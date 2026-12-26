import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { sharedTestHelpers } from "./shared-test-helpers.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/shared-test-helpers", sharedTestHelpers, {
    valid: [
        {
            name: "imported helpers in a browser spec",
            filename: "src/ui/dialog.browser.spec.tsx",
            code: `import { renderAttached, tick } from "@testing/render"
void renderAttached
void tick`,
        },
        {
            name: "shared helper declarations inside the testing module",
            filename: "src/testing/render.tsx",
            code: `export const tick = () => new Promise((resolve) => setTimeout(resolve, 0))`,
        },
        {
            name: "unrelated helper names in a spec",
            filename: "src/ui/command.browser.spec.tsx",
            code: `const tickLeft = () => 0
function renderFrame() { return null }
void tickLeft
void renderFrame`,
        },
        {
            name: "helper declarations outside spec files",
            filename: "src/ui/command.tsx",
            code: `const tick = () => 0
function settle() { return null }
void tick
void settle`,
        },
    ],
    invalid: [
        {
            name: "historical renderAttached copy in the dialog spec",
            filename: "src/ui/dialog.browser.spec.tsx",
            code: `const attached: HTMLElement[] = []

function renderAttached(renderView: () => unknown) {
    const view = renderToContainer(renderView)
    document.body.appendChild(view)
    attached.push(view)

    return view
}`,
            errors: [{ messageId: "localHelper", data: { name: "renderAttached" } }],
        },
        {
            name: "local tick declaration",
            filename: "src/pattern/code-block.browser.spec.tsx",
            code: `const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))`,
            errors: [{ messageId: "localHelper", data: { name: "tick" } }],
        },
        {
            name: "local settle declaration",
            filename: "src/features/lab/demo.browser.spec.tsx",
            code: `const settle = async () => {
    for (let round = 0; round < 5; round++) {
        await tick()
    }
}`,
            errors: [{ messageId: "localHelper", data: { name: "settle" } }],
        },
        {
            name: "local helper in a ts spec outside browser specs",
            filename: "src/ui/render.spec.ts",
            code: `function renderAttached(renderView: () => unknown) { return renderView }`,
            errors: [{ messageId: "localHelper", data: { name: "renderAttached" } }],
        },
    ],
})
