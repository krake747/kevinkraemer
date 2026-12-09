import { apiVersion } from "@core/site/api-version"
import { PUBLIC_HOUR_CACHE } from "@core/site/cache-control"
import {
    agentUnavailableResponse,
    apiNotFoundResponse,
    isAgentMode,
    isApiPath,
    isBypassPath,
    isJsonWrappableFile,
    isMeteredPath,
    isNegotiablePage,
    markdownNotFoundBody,
    originHtmlPath,
    pageNotFoundResponse,
    publishedMediaType,
    upstreamUnavailableResponse,
    wantsJSON,
    wantsMarkdown,
    wantsMarkdownExtension,
    withHeaders,
    withNegotiatedVary,
    withVary,
} from "@core/site/negotiation"
import { agentViewResponse, fileDescriptorResponse, pageDescriptorResponse } from "@core/site/negotiation-descriptor"
import { htmlToMarkdown } from "@core/site/negotiation-markdown"
import {
    createMemoryRateLimiter,
    rateLimitedResponse,
    rateLimitHeaders,
    type RateLimitCheck,
    type RateLimitDecision,
} from "@core/site/negotiation-rate-limit"
import { NEGOTIATED_VARY } from "@core/site/vary"

export type EdgeContext = {
    next: () => Promise<Response>
    ip?: string
    fetchOrigin?: (input: URL, init?: RequestInit) => Promise<Response>
    checkRateLimit?: RateLimitCheck
}

const defaultLimiter = createMemoryRateLimiter()

function originFetch(context: EdgeContext, url: URL, path: string, init?: RequestInit): Promise<Response> {
    const target = new URL(path, url.origin)
    if (context.fetchOrigin) {
        return context.fetchOrigin(target, init)
    }

    return fetch(target, init)
}

const sourceHeader = "x-markdown-source"

function isSourceRequest(request: Request): boolean {
    const pathname = new URL(request.url).pathname.toLowerCase()
    return request.headers.get(sourceHeader) === "1" && pathname.endsWith(".md")
}

function clientIp(request: Request, context: EdgeContext): string | null {
    if (context.ip && context.ip.length > 0) {
        return context.ip
    }
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()

    return forwarded && forwarded.length > 0 ? forwarded : null
}

function markdownResponse(markdown: string): Response {
    const tokenCount = markdown.split(/\s+/).length
    return new Response(markdown, {
        status: 200,
        headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            "Cache-Control": PUBLIC_HOUR_CACHE,
            Vary: NEGOTIATED_VARY,
            "API-Version": apiVersion,
            "x-markdown-tokens": String(tokenCount),
        },
    })
}

type NegotiateInput = {
    request: Request
    context: EdgeContext
    url: URL
    accept: string
    wantsMarkdown: boolean
}

type NegotiateHandler = (input: NegotiateInput) => Promise<Response | null>

async function bypassHandler(input: NegotiateInput): Promise<Response | null> {
    if (isBypassPath(input.url.pathname)) {
        return input.context.next()
    }

    return null
}

async function serveAgentView(context: EdgeContext, url: URL): Promise<Response> {
    let fetched: Response
    try {
        fetched = await originFetch(context, url, "/openapi.json")
    } catch {
        return agentUnavailableResponse()
    }
    if (!fetched.ok) {
        return agentUnavailableResponse()
    }
    let parsed: unknown
    try {
        parsed = await fetched.json()
    } catch {
        return agentUnavailableResponse()
    }

    return agentViewResponse(url.origin, parsed)
}

async function agentHandler(input: NegotiateInput): Promise<Response | null> {
    if (isAgentMode(input.url.pathname, input.url.search)) {
        return serveAgentView(input.context, input.url)
    }

    return null
}

async function apiHandler(input: NegotiateInput): Promise<Response | null> {
    if (isApiPath(input.url.pathname)) {
        return withNegotiatedVary(apiNotFoundResponse(input.url.pathname))
    }

    return null
}

async function publishedHandler(input: NegotiateInput): Promise<Response | null> {
    const mediaType = publishedMediaType(input.url.pathname)
    if (mediaType === undefined) {
        return null
    }
    const response = await input.context.next()
    if (!response.ok) {
        return response
    }

    return withHeaders(response, { "Content-Type": mediaType })
}

async function serveJsonPage(context: EdgeContext, request: Request, url: URL): Promise<Response> {
    let fetched: Response
    try {
        fetched = await originFetch(context, url, originHtmlPath(url.pathname))
    } catch {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    if (!fetched.ok) {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    let parsed: string
    try {
        parsed = await fetched.text()
    } catch {
        return withNegotiatedVary(upstreamUnavailableResponse())
    }

    return withNegotiatedVary(pageDescriptorResponse({ url: request.url, html: parsed }))
}

async function jsonPageHandler(input: NegotiateInput): Promise<Response | null> {
    if (wantsJSON(input.accept) && isNegotiablePage(input.url.pathname)) {
        return serveJsonPage(input.context, input.request, input.url)
    }

    return null
}

async function serveJsonFile(context: EdgeContext, request: Request, url: URL): Promise<Response> {
    let fetched: Response
    try {
        fetched = await originFetch(context, url, url.pathname)
    } catch {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    if (!fetched.ok) {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    const contentType = fetched.headers.get("content-type")?.split(";")[0]?.trim() || "text/plain"
    let parsed: string
    try {
        parsed = await fetched.text()
    } catch {
        return withNegotiatedVary(upstreamUnavailableResponse())
    }

    return withNegotiatedVary(fileDescriptorResponse({ url: request.url, contentType, content: parsed }))
}

async function jsonFileHandler(input: NegotiateInput): Promise<Response | null> {
    if (wantsJSON(input.accept) && isJsonWrappableFile(input.url.pathname)) {
        return serveJsonFile(input.context, input.request, input.url)
    }

    return null
}

async function servePassthrough(context: EdgeContext, url: URL): Promise<Response> {
    const response = await context.next()
    if (isNegotiablePage(url.pathname)) {
        return withVary(response, "Accept")
    }

    return response
}

async function passthroughHandler(input: NegotiateInput): Promise<Response | null> {
    if (input.wantsMarkdown) {
        return null
    }

    return servePassthrough(input.context, input.url)
}

async function readAuthoredMarkdown(context: EdgeContext, url: URL): Promise<string | null> {
    let fetched: Response
    try {
        fetched = await originFetch(context, url, url.pathname, {
            headers: { [sourceHeader]: "1" },
        })
    } catch {
        return null
    }
    if (!fetched.ok) {
        return null
    }
    const contentType = fetched.headers.get("content-type") ?? ""
    if (contentType.includes("text/html")) {
        return null
    }
    try {
        return await fetched.text()
    } catch {
        return null
    }
}

async function serveMarkdown(context: EdgeContext, url: URL): Promise<Response> {
    const authored = await readAuthoredMarkdown(context, url)
    if (authored !== null) {
        return markdownResponse(authored)
    }
    let fetched: Response
    try {
        fetched = await originFetch(context, url, originHtmlPath(url.pathname))
    } catch {
        return upstreamUnavailableResponse()
    }
    if (!fetched.ok) {
        return new Response(markdownNotFoundBody(url.origin), {
            status: 404,
            headers: {
                "Content-Type": "text/markdown; charset=utf-8",
                Vary: NEGOTIATED_VARY,
                "API-Version": apiVersion,
            },
        })
    }
    let parsed: string
    try {
        parsed = await fetched.text()
    } catch {
        return upstreamUnavailableResponse()
    }

    return markdownResponse(htmlToMarkdown(parsed))
}

async function markdownHandler(input: NegotiateInput): Promise<Response | null> {
    if (isNegotiablePage(input.url.pathname)) {
        return serveMarkdown(input.context, input.url)
    }

    return input.context.next()
}

const negotiateHandlers: ReadonlyArray<NegotiateHandler> = [
    bypassHandler,
    agentHandler,
    apiHandler,
    publishedHandler,
    jsonPageHandler,
    jsonFileHandler,
    passthroughHandler,
    markdownHandler,
]

async function negotiate(input: NegotiateInput): Promise<Response> {
    for (const handle of negotiateHandlers) {
        const response = await handle(input)
        if (response !== null) {
            return response
        }
    }

    return input.context.next()
}

export async function handleNegotiatedRequest(request: Request, context: EdgeContext): Promise<Response> {
    if (isSourceRequest(request)) {
        return context.next()
    }
    const url = new URL(request.url)
    const accept = request.headers.get("accept") ?? ""
    const input: NegotiateInput = {
        request,
        context,
        url,
        accept,
        wantsMarkdown: wantsMarkdown(accept) || wantsMarkdownExtension(url.pathname),
    }
    if (!isMeteredPath(url.pathname, url.search, accept)) {
        return negotiate(input)
    }
    const ip = clientIp(request, context)
    if (ip === null) {
        return negotiate(input)
    }
    const check = context.checkRateLimit ?? defaultLimiter.check
    const decision: RateLimitDecision = check(ip)
    if (decision.limited) {
        return withVary(
            withHeaders(rateLimitedResponse(decision.retryAfterSec), rateLimitHeaders(decision)),
            "Accept",
            "Accept-Encoding",
        )
    }
    const response = await negotiate(input)

    return withHeaders(response, rateLimitHeaders(decision))
}
