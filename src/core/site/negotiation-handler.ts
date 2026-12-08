import { Effect, Option } from "effect"

import { apiVersion } from "./api-version.ts"
import { agentViewResponse, fileDescriptorResponse, pageDescriptorResponse } from "./negotiation-descriptor.ts"
import { htmlToMarkdown } from "./negotiation-markdown.ts"
import { type RateLimitDecision, RateLimiter, rateLimitedResponse, rateLimitHeaders } from "./negotiation-rate-limit.ts"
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
} from "./negotiation.ts"
import { NEGOTIATED_VARY } from "./vary.ts"

export type EdgeContext = {
    next: () => Promise<Response>
    ip?: string
    fetchOrigin?: (input: URL, init?: RequestInit) => Promise<Response>
}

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

type NegotiateHandler = (input: NegotiateInput) => Effect.Effect<Option.Option<Response>>

const bypassHandler: NegotiateHandler = (input) => {
    if (isBypassPath(input.url.pathname)) {
        return Effect.map(
            Effect.promise(() => input.context.next()),
            (response) => Option.some(response),
        )
    }

    return Effect.succeed(Option.none())
}

const serveAgentView = Effect.fnUntraced(function* (context: EdgeContext, url: URL) {
    const fetched = yield* Effect.option(Effect.tryPromise(() => originFetch(context, url, "/openapi.json")))
    if (Option.isNone(fetched)) {
        return agentUnavailableResponse()
    }
    if (!fetched.value.ok) {
        return agentUnavailableResponse()
    }
    const parsed = yield* Effect.option(Effect.tryPromise(() => fetched.value.json()))
    if (Option.isNone(parsed)) {
        return agentUnavailableResponse()
    }

    return agentViewResponse(url.origin, parsed.value)
})

const agentHandler: NegotiateHandler = (input) => {
    if (isAgentMode(input.url.pathname, input.url.search)) {
        return Effect.map(serveAgentView(input.context, input.url), (response) => Option.some(response))
    }

    return Effect.succeed(Option.none())
}

const apiHandler: NegotiateHandler = (input) => {
    if (isApiPath(input.url.pathname)) {
        return Effect.succeed(Option.some(withNegotiatedVary(apiNotFoundResponse(input.url.pathname))))
    }

    return Effect.succeed(Option.none())
}

const publishedHandler: NegotiateHandler = (input) =>
    Effect.gen(function* () {
        const mediaType = publishedMediaType(input.url.pathname)
        if (mediaType === undefined) {
            return Option.none()
        }
        const response = yield* Effect.promise(() => input.context.next())
        if (!response.ok) {
            return Option.some(response)
        }

        return Option.some(withHeaders(response, { "Content-Type": mediaType }))
    })

const serveJsonPage = Effect.fnUntraced(function* (context: EdgeContext, request: Request, url: URL) {
    const fetched = yield* Effect.option(
        Effect.tryPromise(() => originFetch(context, url, originHtmlPath(url.pathname))),
    )
    if (Option.isNone(fetched) || !fetched.value.ok) {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    const parsed = yield* Effect.option(Effect.tryPromise(() => fetched.value.text()))
    if (Option.isNone(parsed)) {
        return withNegotiatedVary(upstreamUnavailableResponse())
    }

    return withNegotiatedVary(pageDescriptorResponse({ url: request.url, html: parsed.value }))
})

const jsonPageHandler: NegotiateHandler = (input) => {
    if (wantsJSON(input.accept) && isNegotiablePage(input.url.pathname)) {
        return Effect.map(serveJsonPage(input.context, input.request, input.url), (response) => Option.some(response))
    }

    return Effect.succeed(Option.none())
}

const serveJsonFile = Effect.fnUntraced(function* (context: EdgeContext, request: Request, url: URL) {
    const fetched = yield* Effect.option(Effect.tryPromise(() => originFetch(context, url, url.pathname)))
    if (Option.isNone(fetched) || !fetched.value.ok) {
        return withNegotiatedVary(pageNotFoundResponse(url.pathname))
    }
    const contentType = fetched.value.headers.get("content-type")?.split(";")[0]?.trim() || "text/plain"
    const parsed = yield* Effect.option(Effect.tryPromise(() => fetched.value.text()))
    if (Option.isNone(parsed)) {
        return withNegotiatedVary(upstreamUnavailableResponse())
    }

    return withNegotiatedVary(fileDescriptorResponse({ url: request.url, contentType, content: parsed.value }))
})

const jsonFileHandler: NegotiateHandler = (input) => {
    if (wantsJSON(input.accept) && isJsonWrappableFile(input.url.pathname)) {
        return Effect.map(serveJsonFile(input.context, input.request, input.url), (response) => Option.some(response))
    }

    return Effect.succeed(Option.none())
}

const servePassthrough = Effect.fnUntraced(function* (context: EdgeContext, url: URL) {
    const response = yield* Effect.promise(() => context.next())
    if (isNegotiablePage(url.pathname)) {
        return withVary(response, "Accept")
    }

    return response
})

const passthroughHandler: NegotiateHandler = (input) => {
    if (input.wantsMarkdown) {
        return Effect.succeed(Option.none())
    }

    return Effect.map(servePassthrough(input.context, input.url), (response) => Option.some(response))
}

const readAuthoredMarkdown = Effect.fnUntraced(function* (context: EdgeContext, url: URL) {
    const fetched = yield* Effect.option(
        Effect.tryPromise(() =>
            originFetch(context, url, url.pathname, {
                headers: { [sourceHeader]: "1" },
            }),
        ),
    )
    if (Option.isNone(fetched) || !fetched.value.ok) {
        return null
    }
    const contentType = fetched.value.headers.get("content-type") ?? ""
    if (contentType.includes("text/html")) {
        return null
    }
    const parsed = yield* Effect.option(Effect.tryPromise(() => fetched.value.text()))
    if (Option.isNone(parsed)) {
        return null
    }

    return parsed.value
})

const serveMarkdown = Effect.fnUntraced(function* (context: EdgeContext, url: URL) {
    const authored = yield* readAuthoredMarkdown(context, url)
    if (authored !== null) {
        return markdownResponse(authored)
    }
    const fetched = yield* Effect.option(
        Effect.tryPromise(() => originFetch(context, url, originHtmlPath(url.pathname))),
    )
    if (Option.isNone(fetched)) {
        return upstreamUnavailableResponse()
    }
    if (!fetched.value.ok) {
        return new Response(markdownNotFoundBody(url.origin), {
            status: 404,
            headers: {
                "Content-Type": "text/markdown; charset=utf-8",
                Vary: NEGOTIATED_VARY,
                "API-Version": apiVersion,
            },
        })
    }
    const parsed = yield* Effect.option(Effect.tryPromise(() => fetched.value.text()))
    if (Option.isNone(parsed)) {
        return upstreamUnavailableResponse()
    }

    return markdownResponse(htmlToMarkdown(parsed.value))
})

const markdownHandler: NegotiateHandler = (input) => {
    if (isNegotiablePage(input.url.pathname)) {
        return Effect.map(serveMarkdown(input.context, input.url), (response) => Option.some(response))
    }

    return Effect.map(
        Effect.promise(() => input.context.next()),
        (response) => Option.some(response),
    )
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

const negotiate = Effect.fnUntraced(function* (input: NegotiateInput) {
    for (const handle of negotiateHandlers) {
        const response = yield* handle(input)
        if (Option.isSome(response)) {
            return response.value
        }
    }

    return yield* Effect.promise(() => input.context.next())
})

export const handleNegotiatedRequest: (
    request: Request,
    context: EdgeContext,
) => Effect.Effect<Response, never, RateLimiter> = Effect.fnUntraced(function* (
    request: Request,
    context: EdgeContext,
) {
    if (isSourceRequest(request)) {
        return yield* Effect.promise(() => context.next())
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
        return yield* negotiate(input)
    }
    const ip = clientIp(request, context)
    if (ip === null) {
        return yield* negotiate(input)
    }
    const limiter = yield* RateLimiter
    const decision: RateLimitDecision = yield* limiter.check(ip)
    if (decision.limited) {
        return withVary(
            withHeaders(rateLimitedResponse(decision.retryAfterSec), rateLimitHeaders(decision)),
            "Accept",
            "Accept-Encoding",
        )
    }
    const response = yield* negotiate(input)

    return withHeaders(response, rateLimitHeaders(decision))
})
