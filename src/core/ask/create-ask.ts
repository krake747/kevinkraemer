import { createAnswerer } from "@core/ask/answer"
import { runAsk, type AskAnswer, type AskDependencies } from "@core/ask/ask"
import type { AskError, AskTapeBroken } from "@core/ask/errors"
import { createJudge } from "@core/ask/gate"
import { getAskKeys, type AskKeys } from "@core/ask/keys"
import { parseAskRequest } from "@core/ask/request"
import type { TapeFile } from "@core/ask/tape"
import { Result } from "better-result"

export type Ask = (rawRequest: unknown, abortSignal: AbortSignal) => Promise<Result<AskAnswer, AskError>>

function createAskDependencies(keys: AskKeys): AskDependencies {
    return {
        judge: createJudge(keys.typesafeApiKey, {
            baseURL: keys.typesafeBaseUrl,
            gatewayToken: keys.gatewayToken,
            compression: keys.typesafeBaseUrl === undefined ? undefined : false,
        }),
        answer: createAnswerer(keys.openaiApiKey, { baseURL: keys.openaiBaseUrl, gatewayToken: keys.gatewayToken }),
    }
}

type CreateAskOptions = {
    tape: Result<TapeFile, AskTapeBroken>
    environment: unknown
    makeDependencies?: (keys: AskKeys) => AskDependencies
}

export function createAsk({ tape, environment, makeDependencies = createAskDependencies }: CreateAskOptions): Ask {
    return (rawRequest, abortSignal) =>
        Result.gen(async function* () {
            const parsed = yield* parseAskRequest(rawRequest)
            const keys = yield* getAskKeys(environment)
            const file = yield* tape
            const answer = yield* Result.await(
                runAsk(makeDependencies(keys))(parsed.question, parsed.summarize, file.prints, abortSignal),
            )
            return Result.ok(answer)
        })
}
