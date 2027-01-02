import { createAsk } from "@core/ask/create-ask"
import { readAskEnvironment } from "@core/ask/keys"
import { tapeFileResult } from "@core/ask/tape-data"
import { createAskHandler } from "@features/ask/create-handler"

const askHandler = createAskHandler(
    createAsk({
        tape: tapeFileResult,
        environment: readAskEnvironment(process.env),
    }),
)

function respond(event: { request: Request }): Promise<Response> {
    return askHandler(event.request)
}

export const GET = respond
export const POST = respond
export const OPTIONS = respond
