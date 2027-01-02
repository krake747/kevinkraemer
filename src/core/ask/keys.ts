import { AskKeysMissing } from "@core/ask/errors"
import { Result } from "better-result"
import * as v from "valibot"

export type AskKeys = {
    typesafeApiKey: string
    openaiApiKey: string
    typesafeBaseUrl?: string
    openaiBaseUrl?: string
    gatewayToken?: string
}

const AskKeysSchema = v.object({
    TYPESAFE_API_KEY: v.pipe(v.string(), v.minLength(1), v.description("Typesafe key for the fast decision gate")),
    OPENAI_API_KEY: v.pipe(v.string(), v.minLength(1), v.description("OpenAI key for answer synthesis")),
    TYPESAFE_BASE_URL: v.optional(
        v.pipe(v.string(), v.url(), v.description("AI Gateway endpoint for the Typesafe custom provider")),
    ),
    OPENAI_BASE_URL: v.optional(
        v.pipe(v.string(), v.url(), v.description("AI Gateway OpenAI endpoint for answer synthesis")),
    ),
    CLOUDFLARE_AI_GATEWAY_TOKEN: v.optional(
        v.pipe(v.string(), v.description("Cloudflare API token sent as cf-aig-authorization")),
    ),
})

type AskEnvironment = { [K in keyof typeof AskKeysSchema.entries]?: string }

export function readAskEnvironment(environment: AskEnvironment): AskEnvironment {
    return {
        TYPESAFE_API_KEY: environment.TYPESAFE_API_KEY,
        OPENAI_API_KEY: environment.OPENAI_API_KEY,
        TYPESAFE_BASE_URL: environment.TYPESAFE_BASE_URL,
        OPENAI_BASE_URL: environment.OPENAI_BASE_URL,
        CLOUDFLARE_AI_GATEWAY_TOKEN: environment.CLOUDFLARE_AI_GATEWAY_TOKEN,
    }
}

export function getAskKeys(environment: unknown): Result<AskKeys, AskKeysMissing> {
    const parsed = v.safeParse(AskKeysSchema, environment)
    if (!parsed.success) {
        return Result.err(new AskKeysMissing({ message: "TYPESAFE_API_KEY or OPENAI_API_KEY is not set" }))
    }

    return Result.ok({
        typesafeApiKey: parsed.output.TYPESAFE_API_KEY,
        openaiApiKey: parsed.output.OPENAI_API_KEY,
        typesafeBaseUrl: parsed.output.TYPESAFE_BASE_URL,
        openaiBaseUrl: parsed.output.OPENAI_BASE_URL,
        gatewayToken: parsed.output.CLOUDFLARE_AI_GATEWAY_TOKEN || undefined,
    })
}
