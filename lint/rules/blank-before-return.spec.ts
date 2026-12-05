import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { blankBeforeReturn } from "./blank-before-return.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/blank-before-return", blankBeforeReturn, {
    valid: [
        {
            name: "return opens block",
            filename: "src/foo.ts",
            code: `function foo() {\n    return 1\n}`,
        },
        {
            name: "blank before return",
            filename: "src/foo.ts",
            code: `function foo() {\n    const x = 1\n\n    return x\n}`,
        },
        {
            name: "const only stays tight",
            filename: "src/foo.ts",
            code: `function foo() {\n    const x = 1\n    const y = 2\n    return x + y\n}`,
        },
        {
            name: "first return in branch needs no blank",
            filename: "src/foo.ts",
            code: `function foo(a: boolean) {\n    if (a) {\n        return 1\n    }\n\n    return 2\n}`,
        },
        {
            name: "outside src ignored",
            filename: "scripts/foo.mjs",
            code: `function foo() {\n    const x = 1\n    return x\n}`,
        },
    ],
    invalid: [
        {
            name: "logic before return needs blank",
            filename: "src/foo.ts",
            code: `function foo(a: boolean) {\n    const x = 1\n    if (a) {\n        foo(x)\n    }\n    return x\n}`,
            output: `function foo(a: boolean) {\n    const x = 1\n    if (a) {\n        foo(x)\n    }\n\n    return x\n}`,
            errors: [{ messageId: "missingBlank" }],
        },
        {
            name: "second return needs blank",
            filename: "src/foo.ts",
            code: `function foo(a: boolean) {\n    if (a) {\n        return 1\n    }\n    return 2\n}`,
            output: `function foo(a: boolean) {\n    if (a) {\n        return 1\n    }\n\n    return 2\n}`,
            errors: [{ messageId: "missingBlank" }],
        },
    ],
})
