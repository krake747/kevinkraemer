import { defineHandler } from "void"
import { env } from "void/env"

import { createD1NoteStore } from "../src/features/ask/ama-notes"
import { createMcpHandler } from "../src/features/mcp/create-handler"

function mcpHandler(db: D1Database | undefined): (request: Request) => Promise<Response> {
    return createMcpHandler(
        {
            TYPESAFE_API_KEY: env.TYPESAFE_API_KEY,
            OPENAI_API_KEY: env.OPENAI_API_KEY,
            TYPESAFE_BASE_URL: env.TYPESAFE_BASE_URL,
            OPENAI_BASE_URL: env.OPENAI_BASE_URL,
            CLOUDFLARE_AI_GATEWAY_TOKEN: env.CLOUDFLARE_AI_GATEWAY_TOKEN,
        },
        createD1NoteStore(db),
    )
}

export const GET = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))

export const POST = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))

export const OPTIONS = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))

export const PUT = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))

export const DELETE = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))

export const PATCH = defineHandler((c) => mcpHandler(c.env.DB)(c.req.raw))
