import { readFile } from "node:fs/promises"
import { createServer, type IncomingMessage, type ServerResponse } from "node:http"
import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"

import { ManagedRuntime } from "effect"

import { handleRequest } from "../dist/server/server.js"
import { handleNegotiatedRequest } from "../src/core/site/negotiation-handler.ts"
import { RateLimiter } from "../src/core/site/negotiation-rate-limit.ts"
import { isBypassPath } from "../src/core/site/negotiation.ts"

const root = fileURLToPath(new URL("../", import.meta.url))
const clientDir = join(root, "dist", "client")

const runtime = ManagedRuntime.make(RateLimiter.layer)

type HeaderBlock = { pattern: string; headers: Array<[string, string]> }

function parseHeaderBlocks(text: string): HeaderBlock[] {
    const blocks: HeaderBlock[] = []
    for (const section of text.split(/\r?\n\r?\n/)) {
        const lines = section.split(/\r?\n/).filter((line) => line.trim().length > 0)
        const pattern = lines[0]?.trim()
        if (pattern === undefined) {
            continue
        }
        const headers: Array<[string, string]> = []
        for (const line of lines.slice(1)) {
            const separator = line.indexOf(":")
            if (separator === -1) {
                continue
            }
            headers.push([line.slice(0, separator).trim(), line.slice(separator + 1).trim()])
        }
        blocks.push({ pattern, headers })
    }
    return blocks
}

function headerPatternMatches(pattern: string, pathname: string): boolean {
    if (pattern === pathname) {
        return true
    }
    if (pattern.endsWith("/*")) {
        return pathname.startsWith(pattern.slice(0, -1))
    }
    return false
}

function fileHeaders(pathname: string, blocks: HeaderBlock[]): Array<[string, string]> {
    const merged: Array<[string, string]> = []
    for (const block of blocks) {
        if (headerPatternMatches(block.pattern, pathname)) {
            merged.push(...block.headers)
        }
    }
    return merged
}

type RedirectRule = { from: RegExp; to: string; status: number }

function redirectPatternToRegExp(from: string): RegExp | null {
    if (from.includes("?") || from.includes("#")) {
        return null
    }
    const source = from
        .split("*")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("(.*)")
    try {
        return new RegExp(`^${source}$`)
    } catch {
        return null
    }
}

function parseRedirects(text: string): RedirectRule[] {
    const rules: RedirectRule[] = []
    for (const line of text.split(/\r?\n/)) {
        const trimmed = line.trim()
        if (trimmed.length === 0 || trimmed.startsWith("#")) {
            continue
        }
        const [from, to, status] = trimmed.split(/\s+/)
        if (from === undefined || to === undefined) {
            continue
        }
        const pattern = redirectPatternToRegExp(from)
        if (pattern === null) {
            continue
        }
        const code = status === undefined ? 301 : Number(status)
        if (!Number.isInteger(code)) {
            continue
        }
        rules.push({ from: pattern, to, status: code })
    }
    return rules
}

function applyRedirect(pathname: string, search: string, rules: RedirectRule[]): Response | null {
    for (const rule of rules) {
        const match = rule.from.exec(pathname)
        if (match === null) {
            continue
        }
        let target = rule.to
        for (const [index, group] of match.slice(1).entries()) {
            target = target.replaceAll(`:splat${index === 0 ? "" : String(index + 1)}`, group ?? "")
        }
        target = target.replaceAll(":splat", match[1] ?? "")
        if (search.length > 0 && !target.includes("?")) {
            target = `${target}${search}`
        }
        return new Response(null, { status: rule.status, headers: { Location: target } })
    }
    return null
}

const textTypes = new Map([
    [".html", "text/html; charset=utf-8"],
    [".css", "text/css; charset=utf-8"],
    [".js", "text/javascript; charset=utf-8"],
    [".mjs", "text/javascript; charset=utf-8"],
    [".json", "application/json; charset=utf-8"],
    [".xml", "application/xml; charset=utf-8"],
    [".txt", "text/plain; charset=utf-8"],
    [".md", "text/markdown; charset=utf-8"],
    [".svg", "image/svg+xml"],
    [".png", "image/png"],
    [".ico", "image/vnd.microsoft.icon"],
    [".woff2", "font/woff2"],
    [".pdf", "application/pdf"],
])

function contentTypeFor(pathname: string): string {
    return textTypes.get(extname(pathname).toLowerCase()) ?? "application/octet-stream"
}

async function readClientFile(pathname: string): Promise<Response | null> {
    const candidates = pathname.endsWith("/")
        ? [join(clientDir, pathname, "index.html")]
        : [join(clientDir, pathname), join(clientDir, `${pathname}.html`)]
    for (const candidate of candidates) {
        if (!candidate.startsWith(clientDir)) {
            continue
        }
        try {
            const body = await readFile(candidate)
            return new Response(body, {
                status: 200,
                headers: { "Content-Type": contentTypeFor(candidate) },
            })
        } catch {
            continue
        }
    }
    return null
}

async function notFoundResponse(blocks: HeaderBlock[]): Promise<Response> {
    try {
        const body = await readFile(join(clientDir, "404.html"))
        const headers = new Headers({ "Content-Type": "text/html; charset=utf-8" })
        for (const [name, value] of fileHeaders("/404.html", blocks)) {
            headers.append(name, value)
        }
        return new Response(body, { status: 404, headers })
    } catch {
        return new Response("Not Found", { status: 404 })
    }
}

function readFlag(args: readonly string[], name: string): string | undefined {
    const prefix = `--${name}=`
    for (const [index, arg] of args.entries()) {
        if (arg.startsWith(prefix)) {
            return arg.slice(prefix.length)
        }
        if (arg === `--${name}`) {
            return args[index + 1]
        }
    }
    return undefined
}

function portFlag(args: readonly string[]): number {
    const raw = readFlag(args, "port") ?? "8888"
    const parsed = Number(raw)
    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new Error(`--port expects a positive integer, got "${raw}"`)
    }
    return parsed
}

async function readBody(request: IncomingMessage): Promise<Buffer | undefined> {
    if (request.method === "GET" || request.method === "HEAD") {
        return undefined
    }
    const chunks: Buffer[] = []
    for await (const chunk of request) {
        chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk)
    }
    return Buffer.concat(chunks)
}

function sendResponse(nodeResponse: ServerResponse, response: Response, headOnly: boolean): void {
    const pairs: Array<[string, string]> = []
    response.headers.forEach((value, name) => {
        pairs.push([name, value])
    })
    nodeResponse.writeHead(response.status, pairs)
    if (headOnly) {
        nodeResponse.end()
        return
    }
    response
        .arrayBuffer()
        .then((buffer) => {
            nodeResponse.end(Buffer.from(buffer))
        })
        .catch(() => {
            nodeResponse.end()
        })
}

async function loadTextFile(name: string): Promise<string> {
    try {
        return await readFile(join(clientDir, name), "utf8")
    } catch {
        return ""
    }
}

async function start(port: number): Promise<void> {
    const headerBlocks = parseHeaderBlocks(await loadTextFile("_headers"))
    const redirectRules = parseRedirects(await loadTextFile("_redirects"))

    const fetchOrigin = async (input: URL): Promise<Response> => {
        const file = await readClientFile(input.pathname)
        if (file === null) {
            return new Response("Not Found", { status: 404 })
        }
        return file
    }

    const next = async (request: Request, url: URL): Promise<Response> => {
        const file = await readClientFile(url.pathname)
        if (file !== null) {
            const headers = new Headers(file.headers)
            for (const [name, value] of fileHeaders(url.pathname, headerBlocks)) {
                headers.append(name, value)
            }
            return new Response(file.body, { status: 200, headers })
        }
        const redirect = applyRedirect(url.pathname, url.search, redirectRules)
        if (redirect !== null) {
            return redirect
        }
        if (isBypassPath(url.pathname)) {
            return handleRequest(request)
        }
        return notFoundResponse(headerBlocks)
    }

    const server = createServer((nodeRequest, nodeResponse) => {
        const run = async (): Promise<void> => {
            const host = nodeRequest.headers.host ?? `localhost:${port}`
            const url = new URL(nodeRequest.url ?? "/", `http://${host}`)
            const body = await readBody(nodeRequest)
            const headers = new Headers()
            for (const [name, value] of Object.entries(nodeRequest.headers)) {
                if (value === undefined || name === "connection" || name === "transfer-encoding") {
                    continue
                }
                if (Array.isArray(value)) {
                    for (const entry of value) {
                        headers.append(name, entry)
                    }
                    continue
                }
                headers.set(name, value)
            }
            const request = new Request(url, { method: nodeRequest.method ?? "GET", headers, body })
            const response = await runtime.runPromise(
                handleNegotiatedRequest(request, {
                    next: () => next(request, url),
                    fetchOrigin,
                }),
            )
            sendResponse(nodeResponse, response, nodeRequest.method === "HEAD")
        }
        run().catch(() => {
            if (!nodeResponse.headersSent) {
                nodeResponse.writeHead(500)
            }
            nodeResponse.end()
        })
    })

    server.listen(port, () => {
        console.log(`preview: http://localhost:${port}/ serving dist/client`)
    })
}

const port = portFlag(process.argv.slice(2))
start(port).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
})
