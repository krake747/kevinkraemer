import type { Ask } from "@core/ask/create-ask"
import {
    askProblem,
    defectProblem,
    invalidSummarizeProblem,
    malformedBodyProblem,
    timeoutProblem,
} from "@core/ask/problem"
import { apiVersion } from "@core/site/api-version"
import { problemResponse } from "@core/site/problem"
import { origin } from "@core/site/urls"
import { Panic } from "better-result"

const ASK_METHODS = ["GET", "POST", "OPTIONS"]
const ALLOW_METHODS = ASK_METHODS.join(", ")

const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    Vary: "Origin",
    "API-Version": apiVersion,
    "Accept-Query": "application/json",
}

const jsonHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    ...corsHeaders,
}

const FALSE_TOKENS = new Set(["false", "0"])
const TRUE_TOKENS = new Set(["true", "1"])

type RequestInput =
    | { kind: "parsed"; value: unknown }
    | { kind: "malformed" }
    | { kind: "invalid-summarize"; raw: string }

type SummarizeToken = { kind: "value"; value: boolean } | { kind: "invalid"; raw: string }

function parseBodyText(body: string): RequestInput {
    if (body.length === 0) {
        return { kind: "parsed", value: null }
    }
    try {
        const parsed: unknown = JSON.parse(body)
        return { kind: "parsed", value: parsed }
    } catch {
        return { kind: "malformed" }
    }
}

const MAX_BODY_BYTES = 16_384

function bodyTooLargeProblem(): { status: 413; code: "INVALID_QUESTION"; detail: string; hint: string } {
    return {
        status: 413,
        detail: "The request body is too large.",
        code: "INVALID_QUESTION",
        hint: 'Send a question up to 500 characters as ?question= or {"question"}.',
    }
}

async function readPostInput(request: Request): Promise<RequestInput | { kind: "too-large" }> {
    const length = Number(request.headers.get("content-length") ?? "0")
    if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
        return { kind: "too-large" }
    }
    const body = await request.text()
    if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) {
        return { kind: "too-large" }
    }
    return parseBodyText(body)
}

function parseSummarizeToken(summarize: string | null): SummarizeToken {
    if (summarize === null || TRUE_TOKENS.has(summarize)) {
        return { kind: "value", value: true }
    }
    if (FALSE_TOKENS.has(summarize)) {
        return { kind: "value", value: false }
    }
    return { kind: "invalid", raw: summarize }
}

function readGetInput(request: Request): RequestInput {
    const params = new URL(request.url).searchParams
    const token = parseSummarizeToken(params.get("summarize"))
    if (token.kind === "invalid") {
        return { kind: "invalid-summarize", raw: token.raw }
    }
    return {
        kind: "parsed",
        value: {
            question: params.get("question") ?? undefined,
            summarize: token.value,
        },
    }
}

async function readInput(request: Request): Promise<RequestInput | { kind: "too-large" }> {
    return request.method === "POST" ? readPostInput(request) : readGetInput(request)
}

function isTimeout(error: unknown): boolean {
    return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")
}

function caughtToResponse(error: unknown): Response {
    if (isTimeout(error)) {
        return problemResponse(timeoutProblem(), corsHeaders)
    }
    if (Panic.is(error)) {
        console.error("ask defect", error.cause)
    } else {
        console.error("ask defect", error)
    }
    return problemResponse(defectProblem(), corsHeaders)
}

export function createAskHandler(ask: Ask): (request: Request) => Promise<Response> {
    return async (request) => {
        if (request.method === "OPTIONS") {
            return new Response(null, {
                status: 204,
                headers: {
                    ...jsonHeaders,
                    "Access-Control-Allow-Methods": ALLOW_METHODS,
                    "Access-Control-Allow-Headers": "Content-Type, API-Version",
                },
            })
        }

        if (!ASK_METHODS.includes(request.method)) {
            return problemResponse(
                {
                    status: 405,
                    code: "METHOD_NOT_ALLOWED",
                    detail: `Use one of: ${ALLOW_METHODS}.`,
                    hint: "Send a question to /ask with GET or POST.",
                },
                { ...corsHeaders, Allow: ALLOW_METHODS },
            )
        }

        const input = await readInput(request)
        if (input.kind === "too-large") {
            return problemResponse(bodyTooLargeProblem(), corsHeaders)
        }
        if (input.kind === "malformed") {
            return problemResponse(malformedBodyProblem(), corsHeaders)
        }
        if (input.kind === "invalid-summarize") {
            return problemResponse(invalidSummarizeProblem(input.raw), corsHeaders)
        }

        try {
            const result = await ask(input.value, AbortSignal.timeout(9_000))

            return result.match({
                ok: (answer) => Response.json(answer, { headers: jsonHeaders }),
                err: (error) => problemResponse(askProblem(error), corsHeaders),
            })
        } catch (error) {
            return caughtToResponse(error)
        }
    }
}
