import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { singleSourceLiteral } from "./single-source-literal.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/single-source-literal", singleSourceLiteral, {
    valid: [
        {
            name: "the owning module may spell the literal",
            filename: "src/core/site/respond.ts",
            code: `export const JSON_CONTENT_TYPE = "application/json; charset=utf-8"`,
        },
        {
            name: "reduced motion goes through the helper",
            filename: "src/features/footer/pixel-avatar.tsx",
            code: `const prefersReducedMotion = createPrefersReducedMotion()`,
        },
        {
            name: "unrelated cache policy stays local",
            filename: "src/core/site/site-files.ts",
            code: `const policy = "no-store"`,
        },
        {
            name: "specs may spell literals",
            filename: "src/core/site/respond.spec.ts",
            code: `expect(header).toBe("application/json; charset=utf-8")`,
        },
        {
            name: "outside src ignored",
            filename: "netlify/edge-functions/lib/descriptor.ts",
            code: `const type = "application/json; charset=utf-8"`,
        },
    ],
    invalid: [
        {
            name: "reduced motion query retyped (ama, footer, scroll reveal)",
            filename: "src/features/footer/pixel-avatar.tsx",
            code: `const prefersReducedMotion = createMediaQuery("(prefers-reduced-motion: reduce)")`,
            errors: [{ messageId: "retyped" }],
        },
        {
            name: "ama failure copy retyped",
            filename: "src/features/ama/create-conversation.ts",
            code: `const failure = { detail: "The answer did not arrive. Try again." }`,
            errors: [{ messageId: "retyped" }],
        },
        {
            name: "json content type retyped",
            filename: "src/features/ask/create-handler.ts",
            code: `const jsonHeaders = { "Content-Type": "application/json; charset=utf-8" }`,
            errors: [{ messageId: "retyped" }],
        },
        {
            name: "cache policy retyped",
            filename: "src/core/site/endpoints.ts",
            code: `const headers = { cacheControl: "public, max-age=86400" }`,
            errors: [{ messageId: "retyped" }],
        },
    ],
})
