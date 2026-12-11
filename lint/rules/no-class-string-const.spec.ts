import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { noClassStringConst } from "./no-class-string-const.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/no-class-string-const", noClassStringConst, {
    valid: [
        {
            name: "object lookup table of class strings",
            code: `const TONE_CLASS: Record<Tone, string> = { dark: "bg-stone-600 dark:bg-stone-500" }`,
        },
        {
            name: "ordinary single-token string",
            code: `const model = "gpt-6-luna"`,
        },
        {
            name: "function-local class string",
            code: `function classes() { const row = "flex px-4 dark:bg-stone-500"; return row }`,
        },
        {
            name: "cx with a conditional argument",
            code: `const row = cx("flex px-4", cond && "dark:bg-stone-500")`,
        },
        {
            name: "cx with a variable argument",
            code: `const row = cx(extra, "flex px-4 dark:bg-stone-500")`,
        },
        {
            name: "function-local static cx",
            code: `function classes() { const row = cx("flex px-4", "dark:bg-stone-500"); return row }`,
        },
        {
            name: "cva recipe definition",
            code: `const row = cva({ base: "flex px-4 dark:bg-stone-500" })`,
        },
    ],
    invalid: [
        {
            name: "module-level Tailwind string",
            code: `const row = "flex px-4 dark:bg-stone-500"`,
            errors: [{ messageId: "classConst" }],
        },
        {
            name: "static cx constant",
            code: `const row = cx("flex px-4", "dark:bg-stone-500")`,
            errors: [{ messageId: "classConst" }],
        },
        {
            name: "cx with single utilities per argument",
            code: `const betOption = cx("rounded", "px-2")`,
            errors: [{ messageId: "classConst" }],
        },
        {
            name: "cx with template literal single utility",
            code: 'const betOption = cx(`rounded`, "px-2")',
            errors: [{ messageId: "classConst" }],
        },
        {
            name: "cx with a recipe call and a static string",
            code: `const row = cx(button({ variant: "secondary" }), "flex px-4 dark:bg-stone-500")`,
            errors: [{ messageId: "classConst" }],
        },
    ],
})
