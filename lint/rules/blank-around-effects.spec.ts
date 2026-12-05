import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { blankAroundEffects } from "./blank-around-effects.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/blank-around-effects", blankAroundEffects, {
    valid: [
        {
            name: "effect first needs no blank before",
            filename: "src/foo.ts",
            code: `function foo() {\n    onSettled(() => {\n        foo()\n    })\n\n    const x = 1\n\n    return x\n}`,
        },
        {
            name: "non effect calls stay tight",
            filename: "src/foo.ts",
            code: `function foo() {\n    reset()\n    const x = 1\n    setSearchParams(x)\n}`,
        },
        {
            name: "outside src ignored",
            filename: "scripts/foo.mjs",
            code: `function foo() {\n    const x = 1\n    onSettled(x)\n    const y = 2\n}`,
        },
    ],
    invalid: [
        {
            name: "missing blank before effect autofixes",
            filename: "src/foo.ts",
            code: `function foo() {\n    const x = 1\n    onSettled(() => {\n        foo()\n    })\n\n    const y = 2\n}`,
            output: `function foo() {\n    const x = 1\n\n    onSettled(() => {\n        foo()\n    })\n\n    const y = 2\n}`,
            errors: [{ messageId: "missingBefore" }],
        },
        {
            name: "missing blank after effect autofixes",
            filename: "src/foo.ts",
            code: `function foo() {\n    const x = 1\n\n    onSettled(() => {\n        foo()\n    })\n    const y = 2\n}`,
            output: `function foo() {\n    const x = 1\n\n    onSettled(() => {\n        foo()\n    })\n\n    const y = 2\n}`,
            errors: [{ messageId: "missingAfter" }],
        },
    ],
})
