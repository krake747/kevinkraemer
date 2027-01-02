import { AskKeysMissing } from "@core/ask/errors"
import { getAskKeys, readAskEnvironment } from "@core/ask/keys"
import { describe, expect, it } from "vite-plus/test"

describe("ask environment selection", () => {
    it("picks only the ask keys from the source", () => {
        const source = {
            TYPESAFE_API_KEY: "ts",
            OPENAI_API_KEY: "oa",
            TYPESAFE_BASE_URL: "https://gateway.example.com/typesafe",
            OPENAI_BASE_URL: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
            CLOUDFLARE_AI_GATEWAY_TOKEN: "cf-token",
            UNRELATED: "ignored",
        }
        expect(readAskEnvironment(source)).toEqual({
            TYPESAFE_API_KEY: "ts",
            OPENAI_API_KEY: "oa",
            TYPESAFE_BASE_URL: "https://gateway.example.com/typesafe",
            OPENAI_BASE_URL: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
            CLOUDFLARE_AI_GATEWAY_TOKEN: "cf-token",
        })
    })

    it("keeps missing fields as undefined", () => {
        expect(readAskEnvironment({})).toEqual({
            TYPESAFE_API_KEY: undefined,
            OPENAI_API_KEY: undefined,
            TYPESAFE_BASE_URL: undefined,
            OPENAI_BASE_URL: undefined,
            CLOUDFLARE_AI_GATEWAY_TOKEN: undefined,
        })
    })
})

describe("ask keys", () => {
    it("returns keys when both are set", () => {
        const result = getAskKeys({ TYPESAFE_API_KEY: "ts", OPENAI_API_KEY: "oa" })
        expect(result.match({ ok: (keys) => keys, err: () => null })).toEqual({
            typesafeApiKey: "ts",
            openaiApiKey: "oa",
            typesafeBaseUrl: undefined,
            openaiBaseUrl: undefined,
        })
    })

    it("passes gateway endpoints through when set", () => {
        const result = getAskKeys({
            TYPESAFE_API_KEY: "ts",
            OPENAI_API_KEY: "oa",
            TYPESAFE_BASE_URL: "https://gateway.example.com/typesafe",
            OPENAI_BASE_URL: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
            CLOUDFLARE_AI_GATEWAY_TOKEN: "cf-token",
        })
        expect(result.match({ ok: (keys) => keys, err: () => null })).toEqual({
            typesafeApiKey: "ts",
            openaiApiKey: "oa",
            typesafeBaseUrl: "https://gateway.example.com/typesafe",
            openaiBaseUrl: "https://gateway.ai.cloudflare.com/v1/account/kevinkraemer/openai",
            gatewayToken: "cf-token",
        })
    })

    it("normalizes a missing or empty gateway token to undefined", () => {
        for (const env of [
            { TYPESAFE_API_KEY: "ts", OPENAI_API_KEY: "oa" },
            { TYPESAFE_API_KEY: "ts", OPENAI_API_KEY: "oa", CLOUDFLARE_AI_GATEWAY_TOKEN: "" },
        ]) {
            const result = getAskKeys(env)
            expect(result.match({ ok: (keys) => keys.gatewayToken, err: () => "err" })).toBeUndefined()
        }
    })

    it("returns AskKeysMissing when a gateway endpoint is not a URL", () => {
        for (const env of [
            {
                TYPESAFE_API_KEY: "ts",
                OPENAI_API_KEY: "oa",
                OPENAI_BASE_URL: "not-a-url",
            },
            {
                TYPESAFE_API_KEY: "ts",
                OPENAI_API_KEY: "oa",
                TYPESAFE_BASE_URL: "not-a-url",
            },
        ]) {
            const result = getAskKeys(env)
            expect(result.match({ ok: () => false, err: (error) => AskKeysMissing.is(error) })).toBe(true)
        }
    })

    it("returns AskKeysMissing when either key is missing or empty", () => {
        for (const env of [
            {},
            { TYPESAFE_API_KEY: "", OPENAI_API_KEY: "oa" },
            { TYPESAFE_API_KEY: "ts" },
            { TYPESAFE_API_KEY: "ts", OPENAI_API_KEY: "" },
        ]) {
            const result = getAskKeys(env)
            expect(result.match({ ok: () => false, err: (error) => AskKeysMissing.is(error) })).toBe(true)
        }
    })
})
