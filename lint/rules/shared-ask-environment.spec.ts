import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { sharedAskEnvironment } from "./shared-ask-environment.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "ts" } },
})

tester.run("kk/shared-ask-environment", sharedAskEnvironment, {
    valid: [
        {
            name: "src route selects the environment through the helper",
            filename: "src/routes/mcp.ts",
            code: `import { readAskEnvironment } from "@core/ask/keys"\nconst mcpHandler = createMcpHandler(readAskEnvironment(process.env))`,
        },
        {
            name: "worker route selects the environment through the helper",
            filename: "routes/mcp.ts",
            code: `import { readAskEnvironment } from "../src/core/ask/keys"\nconst mcpHandler = createMcpHandler(readAskEnvironment(env))`,
        },
        {
            name: "the owner module may map the environment keys",
            filename: "src/core/ask/keys.ts",
            code: `export function readAskEnvironment(environment) { return { TYPESAFE_API_KEY: environment.TYPESAFE_API_KEY, OPENAI_API_KEY: environment.OPENAI_API_KEY, TYPESAFE_BASE_URL: environment.TYPESAFE_BASE_URL, OPENAI_BASE_URL: environment.OPENAI_BASE_URL, CLOUDFLARE_AI_GATEWAY_TOKEN: environment.CLOUDFLARE_AI_GATEWAY_TOKEN } }`,
        },
        {
            name: "a partial selection stays local",
            filename: "src/features/ask/create-handler.ts",
            code: `const keys = { TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY, OPENAI_API_KEY: process.env.OPENAI_API_KEY }`,
        },
        {
            name: "spec fixtures may map the environment keys",
            filename: "src/core/ask/keys.spec.ts",
            code: `const env = { TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY, OPENAI_API_KEY: process.env.OPENAI_API_KEY, TYPESAFE_BASE_URL: process.env.TYPESAFE_BASE_URL, OPENAI_BASE_URL: process.env.OPENAI_BASE_URL, CLOUDFLARE_AI_GATEWAY_TOKEN: process.env.CLOUDFLARE_AI_GATEWAY_TOKEN }`,
        },
        {
            name: "outside src and edge ignored",
            filename: "scripts/probe.mts",
            code: `const env = { TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY, OPENAI_API_KEY: process.env.OPENAI_API_KEY, TYPESAFE_BASE_URL: process.env.TYPESAFE_BASE_URL, OPENAI_BASE_URL: process.env.OPENAI_BASE_URL, CLOUDFLARE_AI_GATEWAY_TOKEN: process.env.CLOUDFLARE_AI_GATEWAY_TOKEN }`,
        },
    ],
    invalid: [
        {
            name: "historical src ask route maps the environment inline",
            filename: "src/routes/ask.ts",
            code: `const askHandler = createAskHandler(\n    createAsk({\n        tape: tapeFileResult,\n        environment: {\n            TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY,\n            OPENAI_API_KEY: process.env.OPENAI_API_KEY,\n            TYPESAFE_BASE_URL: process.env.TYPESAFE_BASE_URL,\n            OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,\n            CLOUDFLARE_AI_GATEWAY_TOKEN: process.env.CLOUDFLARE_AI_GATEWAY_TOKEN,\n        },\n    }),\n)`,
            errors: [{ messageId: "inlineMapping" }],
        },
        {
            name: "historical src mcp route maps the environment inline",
            filename: "src/routes/mcp.ts",
            code: `const mcpHandler = createMcpHandler({\n    TYPESAFE_API_KEY: process.env.TYPESAFE_API_KEY,\n    OPENAI_API_KEY: process.env.OPENAI_API_KEY,\n    TYPESAFE_BASE_URL: process.env.TYPESAFE_BASE_URL,\n    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL,\n    CLOUDFLARE_AI_GATEWAY_TOKEN: process.env.CLOUDFLARE_AI_GATEWAY_TOKEN,\n})`,
            errors: [{ messageId: "inlineMapping" }],
        },
        {
            name: "historical worker ask route maps the environment inline",
            filename: "routes/ask.ts",
            code: `const askHandler = createAskHandler(\n    createAsk({\n        tape: tapeFileResult,\n        environment: {\n            TYPESAFE_API_KEY: env.TYPESAFE_API_KEY,\n            OPENAI_API_KEY: env.OPENAI_API_KEY,\n            TYPESAFE_BASE_URL: env.TYPESAFE_BASE_URL,\n            OPENAI_BASE_URL: env.OPENAI_BASE_URL,\n            CLOUDFLARE_AI_GATEWAY_TOKEN: env.CLOUDFLARE_AI_GATEWAY_TOKEN,\n        },\n    }),\n)`,
            errors: [{ messageId: "inlineMapping" }],
        },
        {
            name: "historical worker mcp route maps the environment inline",
            filename: "routes/mcp.ts",
            code: `const mcpHandler = createMcpHandler({\n    TYPESAFE_API_KEY: env.TYPESAFE_API_KEY,\n    OPENAI_API_KEY: env.OPENAI_API_KEY,\n    TYPESAFE_BASE_URL: env.TYPESAFE_BASE_URL,\n    OPENAI_BASE_URL: env.OPENAI_BASE_URL,\n    CLOUDFLARE_AI_GATEWAY_TOKEN: env.CLOUDFLARE_AI_GATEWAY_TOKEN,\n})`,
            errors: [{ messageId: "inlineMapping" }],
        },
    ],
})
