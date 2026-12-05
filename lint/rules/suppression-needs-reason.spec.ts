import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { suppressionNeedsReason } from "./suppression-needs-reason.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/suppression-needs-reason", suppressionNeedsReason, {
    valid: [
        {
            name: "oxlint directive with a reason",
            filename: "src/core/site/navigation.ts",
            code: `// oxlint-disable-next-line typescript/consistent-type-definitions -- declaration merging needs an interface\ninterface RouteInfo {}`,
        },
        {
            name: "fallow directive with a reason",
            filename: "src/foo.ts",
            code: `// fallow-ignore-next-line code-duplication -- both sides mirror one wire format\nconst a = 1`,
        },
        {
            name: "ts-expect-error with a reason",
            filename: "src/foo.ts",
            code: `// @ts-expect-error upstream type omits the dialog method\ndialog.showModal()`,
        },
        {
            name: "plain comments are not suppressions",
            filename: "src/foo.ts",
            code: `// reference\nconst a = 1`,
        },
    ],
    invalid: [
        {
            name: "block disable in JSX with no reason (78ae7d8)",
            filename: "src/pattern/code-block.tsx",
            code: `const a = <div>{/* oxlint-disable jsx-a11y/no-noninteractive-tabindex */}<pre tabindex={0} /></div>`,
            errors: [{ messageId: "missingReason" }],
        },
        {
            name: "next-line disable with no reason (281b537)",
            filename: "src/core/site/navigation.ts",
            code: `// oxlint-disable-next-line typescript/consistent-type-definitions\ninterface RouteInfo {}`,
            errors: [{ messageId: "missingReason" }],
        },
        {
            name: "reason too short to say anything",
            filename: "src/foo.ts",
            code: `// eslint-disable-next-line no-undef -- ok\nconst a = b`,
            errors: [{ messageId: "missingReason" }],
        },
        {
            name: "bare ts-expect-error",
            filename: "src/foo.ts",
            code: `// @ts-expect-error\ndialog.showModal()`,
            errors: [{ messageId: "tsReason" }],
        },
        {
            name: "ts-ignore with a reason is still banned (cliche-lint.mjs)",
            filename: "scripts/prose/cliche-lint.mjs",
            code: `// @ts-ignore - globSync may not exist on older Node but we check\nif (typeof globSync === "function") {}`,
            errors: [{ messageId: "tsBlanket" }],
        },
    ],
})
