import { emptyNoteStore } from "@core/ask/note-store"
import { createMcpHandler } from "@features/mcp/create-handler"

const mcpHandler = createMcpHandler(
    {
        TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY,
        OPENAI_API_KEY: process.env.OPENAI_API_KEY,
        TYPESAFE_BASE_URL: process.env.TYPESAFE_BASE_URL,
        OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,
        CLOUDFLARE_AI_GATEWAY_TOKEN: process.env.CLOUDFLARE_AI_GATEWAY_TOKEN,
    },
    emptyNoteStore,
)

function respond(event: { request: Request }): Promise<Response> {
    return mcpHandler(event.request)
}

export const POST = respond
export const OPTIONS = respond
export const GET = respond
export const PUT = respond
export const DELETE = respond
export const PATCH = respond
