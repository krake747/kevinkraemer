import { defineHandler } from "void"
import { env } from "void/env"

import { createAsk } from "../src/core/ask/create-ask"
import { readAskEnvironment } from "../src/core/ask/keys"
import { tapeFileResult } from "../src/core/ask/tape-data"
import { createAskHandler } from "../src/features/ask/create-handler"

const askHandler = createAskHandler(
    createAsk({
        tape: tapeFileResult,
        environment: readAskEnvironment(env),
    }),
)

export const GET = defineHandler((c) => askHandler(c.req.raw))

export const POST = defineHandler((c) => askHandler(c.req.raw))

export const OPTIONS = defineHandler((c) => askHandler(c.req.raw))
