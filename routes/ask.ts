import { defineHandler } from "void"
import { env } from "void/env"

import { createAsk } from "../src/core/ask/create-ask"
import { tapeFileResult } from "../src/core/ask/tape-data"
import { createD1NoteStore } from "../src/features/ask/ama-notes"
import { createAskHandler } from "../src/features/ask/create-handler"

function askHandler(db: D1Database | undefined): (request: Request) => Promise<Response> {
    return createAskHandler(
        createAsk({
            tape: tapeFileResult,
            notes: createD1NoteStore(db),
            environment: {
                TYPESAFE_API_KEY: env.TYPESAFE_API_KEY,
                OPENAI_API_KEY: env.OPENAI_API_KEY,
                TYPESAFE_BASE_URL: env.TYPESAFE_BASE_URL,
                OPENAI_BASE_URL: env.OPENAI_BASE_URL,
                CLOUDFLARE_AI_GATEWAY_TOKEN: env.CLOUDFLARE_AI_GATEWAY_TOKEN,
            },
        }),
    )
}

export const GET = defineHandler((c) => askHandler(c.env.DB)(c.req.raw))

export const POST = defineHandler((c) => askHandler(c.env.DB)(c.req.raw))

export const OPTIONS = defineHandler((c) => askHandler(c.env.DB)(c.req.raw))
