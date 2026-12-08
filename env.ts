import { defineEnv, string } from "void/env"

export default defineEnv({
    TYPESAFE_API_KEY: string().optional(),
    OPENAI_API_KEY: string().optional(),
    TYPESAFE_BASE_URL: string().optional(),
    OPENAI_BASE_URL: string().optional(),
    CLOUDFLARE_AI_GATEWAY_TOKEN: string().optional(),
})
