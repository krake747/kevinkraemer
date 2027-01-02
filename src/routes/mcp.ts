import { readAskEnvironment } from "@core/ask/keys"
import { createMcpHandler } from "@features/mcp/create-handler"

const mcpHandler = createMcpHandler(readAskEnvironment(process.env))

function respond(event: { request: Request }): Promise<Response> {
    return mcpHandler(event.request)
}

export const POST = respond
export const OPTIONS = respond
export const GET = respond
export const PUT = respond
export const DELETE = respond
export const PATCH = respond
