import { createAsk } from "@core/ask/create-ask"
import { AskUpstream } from "@core/ask/errors"
import type { AskKeys } from "@core/ask/keys"
import { emptyNoteStore } from "@core/ask/note-store"
import { TAPE_VERSION, type TapePrint } from "@core/ask/tape"
import { Result } from "better-result"
import { describe, expect, it } from "vite-plus/test"

const print: TapePrint = {
    kind: "page",
    path: "/career",
    title: "Career",
    description: "Career facts",
    content: "Built a risk engine.",
}

describe("ask gateway wiring", () => {
    it("hands gateway endpoints from the environment to the dependencies", async () => {
        let seen: AskKeys | undefined
        const ask = createAsk({
            tape: Result.ok({ version: TAPE_VERSION, sourceHash: "spec", prints: [print] }),
            notes: emptyNoteStore,
            environment: {
                TYPESAFE_API_KEY: "ts",
                OPENAI_API_KEY: "oa",
                TYPESAFE_BASE_URL: "https://gateway.example.com/typesafe",
                OPENAI_BASE_URL: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
                CLOUDFLARE_AI_GATEWAY_TOKEN: "cf-token",
            },
            makeDependencies: (keys) => {
                seen = keys

                return {
                    judge: () => {
                        return Promise.resolve(Result.err(new AskUpstream({ message: "unreachable", cause: null })))
                    },
                    answer: () => {
                        return Promise.resolve(Result.ok("unused"))
                    },
                }
            },
        })

        await ask({ question: "What did Kevin build?", summarize: false }, AbortSignal.timeout(1000))

        expect(seen).toEqual({
            typesafeApiKey: "ts",
            openaiApiKey: "oa",
            typesafeBaseUrl: "https://gateway.example.com/typesafe",
            openaiBaseUrl: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
            gatewayToken: "cf-token",
        })
    })
})
