import { defineHandler } from "void"
import { env } from "void/env"

import { apiVersion } from "../src/core/site/api-version"
import { problemResponse } from "../src/core/site/problem"
import { origin } from "../src/core/site/urls"
import { addOriginToVary } from "../src/core/site/vary"
import { createMcpHandler } from "../src/features/mcp/create-handler"

const methods = ["POST", "OPTIONS"]
const ALLOW_METHODS = methods.join(", ")

const mcpHandler = createMcpHandler({
    TYPESAFE_API_KEY: env.TYPESAFE_API_KEY,
    OPENAI_API_KEY: env.OPENAI_API_KEY,
})

function methodNotAllowed(): Response {
    return problemResponse(
        {
            status: 405,
            code: "METHOD_NOT_ALLOWED",
            detail: "MCP is a JSON-RPC protocol carried over POST.",
            hint: "Send a JSON-RPC message with POST and Accept: application/json, text/event-stream.",
        },
        { Allow: ALLOW_METHODS },
    )
}

async function respond(request: Request): Promise<Response> {
    if (!methods.includes(request.method)) {
        return methodNotAllowed()
    }

    const response = await mcpHandler(request)
    const headers = new Headers(response.headers)
    headers.set("Access-Control-Allow-Origin", origin)
    headers.set("Vary", addOriginToVary(headers.get("Vary")))
    headers.set("API-Version", apiVersion)

    return new Response(response.body, { status: response.status, headers })
}

export const GET = defineHandler((c) => respond(c.req.raw))

export const POST = defineHandler((c) => respond(c.req.raw))

export const OPTIONS = defineHandler((c) => respond(c.req.raw))

export const PUT = defineHandler((c) => respond(c.req.raw))

export const DELETE = defineHandler((c) => respond(c.req.raw))

export const PATCH = defineHandler((c) => respond(c.req.raw))
