import { MAX_BODY_BYTES, bodyExceedsByteLimit } from "@core/ask/body"
import type { Ask } from "@core/ask/create-ask"
import {
    askProblem,
    bodyTooLargeProblem,
    defectProblem,
    invalidSummarizeProblem,
    malformedBodyProblem,
    timeoutProblem,
} from "@core/ask/problem"
import { apiVersion } from "@core/site/api-version"
import { problemResponse } from "@core/site/problem"
import { JSON_CONTENT_TYPE } from "@core/site/respond"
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
    "Content-Type": JSON_CONTENT_TYPE,
    ...corsHeaders,
}

const FALSE_TOKENS = new Set(["false", "0"])
const TRUE_TOKENS = new Set(["true", "1"])

type RequestInput =
    | { kind: "parsed"; body: unknown }
    | { kind: "malformed" }
    | { kind: "invalid-summarize"; raw: string }

type SummarizeToken = { kind: "value"; enabled: boolean } | { kind: "invalid"; raw: string }

function parseBodyText(body: string): RequestInput {
    if (body.length === 0) {
        return { kind: "parsed", body: null }
    }
    try {
        const parsed: unknown = JSON.parse(body)
        return { kind: "parsed", body: parsed }
    } catch {
        return { kind: "malformed" }
    }
}

async function readPostInput(request: Request): Promise<RequestInput | { kind: "too-large" }> {
    const length = Number(request.headers.get("content-length") ?? "0")
    if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
        return { kind: "too-large" }
    }
    const body = await request.text()
    if (bodyExceedsByteLimit(body)) {
        return { kind: "too-large" }
    }

    return parseBodyText(body)
}

function parseSummarizeToken(rawSummarize: string | null): SummarizeToken {
    if (rawSummarize === null || TRUE_TOKENS.has(rawSummarize)) {
        return { kind: "value", enabled: true }
    }
    if (FALSE_TOKENS.has(rawSummarize)) {
        return { kind: "value", enabled: false }
    }

    return { kind: "invalid", raw: rawSummarize }
}

function readGetInput(request: Request): RequestInput {
    const params = new URL(request.url).searchParams
    const summarizeToken = parseSummarizeToken(params.get("summarize"))
    if (summarizeToken.kind === "invalid") {
        return { kind: "invalid-summarize", raw: summarizeToken.raw }
    }

    return {
        kind: "parsed",
        body: {
            question: params.get("question") ?? undefined,
            summarize: summarizeToken.enabled,
        },
    }
}

async function readRequestInput(request: Request): Promise<RequestInput | { kind: "too-large" }> {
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

        const requestInput = await readRequestInput(request)
        if (requestInput.kind === "too-large") {
            return problemResponse(bodyTooLargeProblem(), corsHeaders)
        }
        if (requestInput.kind === "malformed") {
            return problemResponse(malformedBodyProblem(), corsHeaders)
        }
        if (requestInput.kind === "invalid-summarize") {
            return problemResponse(invalidSummarizeProblem(requestInput.raw), corsHeaders)
        }

        try {
            const result = await ask(requestInput.body, AbortSignal.timeout(9_000))

            return result.match({
                ok: (answer) => Response.json(answer, { headers: jsonHeaders }),
                err: (error) => problemResponse(askProblem(error), corsHeaders),
            })
        } catch (error) {
            return caughtToResponse(error)
        }
    }
}
