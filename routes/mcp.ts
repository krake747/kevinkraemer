import { defineHandler } from "void"
import { env } from "void/env"

import { readAskEnvironment } from "../src/core/ask/keys"
import { createMcpHandler } from "../src/features/mcp/create-handler"

const mcpHandler = createMcpHandler(readAskEnvironment(env))

export const GET = defineHandler((c) => mcpHandler(c.req.raw))

export const POST = defineHandler((c) => mcpHandler(c.req.raw))

export const OPTIONS = defineHandler((c) => mcpHandler(c.req.raw))

export const PUT = defineHandler((c) => mcpHandler(c.req.raw))

export const DELETE = defineHandler((c) => mcpHandler(c.req.raw))

export const PATCH = defineHandler((c) => mcpHandler(c.req.raw))
