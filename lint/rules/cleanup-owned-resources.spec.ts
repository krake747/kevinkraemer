import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { cleanupOwnedResources } from "./cleanup-owned-resources.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/cleanup-owned-resources", cleanupOwnedResources, {
    valid: [
        {
            name: "observer stopped in onCleanup",
            filename: "src/pattern/create-scroll-reveal.ts",
            code: `export function createScrollReveal() {\n    const { stop } = makeIntersectionObserver([], () => {}, {})\n\n    onCleanup(stop)\n}`,
        },
        {
            name: "debounce cleared in onCleanup",
            filename: "src/pattern/create-debounced-input.ts",
            code: `export function createDebouncedInput() {\n    const commit = debounce(() => {}, 10)\n\n    onCleanup(() => {\n        commit.clear()\n    })\n}`,
        },
        {
            name: "controller created in a handler, aborted in onCleanup of the owner",
            filename: "src/features/ama/create-conversation.ts",
            code: `export function createAmaConversation() {\n    const controllers = new Set()\n\n    onCleanup(() => {\n        for (const controller of controllers) {\n            controller.abort()\n        }\n    })\n\n    const ask = () => {\n        const controller = new AbortController()\n        controllers.add(controller)\n    }\n\n    return ask\n}`,
        },
        {
            name: "timer cleared by the cleanup returned from onSettled",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    onSettled(() => {\n        const timer = setInterval(tick, 60000)\n\n        return () => {\n            clearInterval(timer)\n        }\n    })\n}`,
        },
        {
            name: "timer cleared by an expression-bodied cleanup",
            filename: "src/features/command-palette/provider.tsx",
            code: `export function Provider() {\n    let flashTimer\n\n    onSettled(() => () => clearTimeout(flashTimer))\n\n    const flash = () => {\n        flashTimer = setTimeout(reset, 10)\n    }\n\n    return flash\n}`,
        },
        {
            name: "timer cleared by the cleanup returned from createEffect",
            filename: "src/features/footer/pixel-avatar.tsx",
            code: `function createBlink(active) {\n    createEffect(\n        () => active(),\n        () => {\n            const open = setTimeout(blink, 10)\n\n            return () => {\n                clearTimeout(open)\n            }\n        },\n    )\n}`,
        },
        {
            name: "createTimer at component top level owns its cleanup",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    createTimer(tick, 60000, setInterval)\n}`,
        },
        {
            name: "pausable timer owned at component top level",
            filename: "src/features/command-palette/provider.tsx",
            code: `export function Provider() {\n    const timer = makePausableTimer(reset, 10)\n\n    onCleanup(timer.stop)\n}`,
        },
        {
            name: "createEventListener inside onSettled is allowed because it uses tryOnCleanup",
            filename: "src/features/command-palette/dialog.tsx",
            code: `export function Dialog() {\n    onSettled(() => {\n        createEventListener(document, "keydown", close)\n    })\n}`,
        },
        {
            name: "createTimeoutLoop inside onSettled is allowed because it registers no cleanup",
            filename: "src/features/footer/pixel-avatar.tsx",
            code: `export function Avatar() {\n    onSettled(() => {\n        createTimeoutLoop(blink, 3000)\n    })\n}`,
        },
        {
            name: "module-level helper has no owner to release into",
            filename: "src/core/theme.ts",
            code: `const timer = setTimeout(go, 10)`,
        },
        {
            name: "specs ignored",
            filename: "src/pattern/create-debounced-input.spec.ts",
            code: `function run() {\n    setTimeout(go, 10)\n}`,
        },
        {
            name: "shared test helpers ignored",
            filename: "src/testing/render.tsx",
            code: `export const tick = () => new Promise((resolve) => setTimeout(resolve, 0))`,
        },
        {
            name: "outside src ignored",
            filename: "scripts/probe.mts",
            code: `function run() {\n    setTimeout(go, 10)\n}`,
        },
    ],
    invalid: [
        {
            name: "scroll reveal observer never stopped (15d7185)",
            filename: "src/pattern/create-scroll-reveal.ts",
            code: `export function createScrollReveal() {\n    const { add, remove } = makeIntersectionObserver([], () => {}, {})\n\n    return add\n}`,
            errors: [{ messageId: "missingCleanup", data: { name: "makeIntersectionObserver" } }],
        },
        {
            name: "debounced commit never cleared (b200bdb)",
            filename: "src/pattern/create-debounced-input.ts",
            code: `export function createDebouncedInput() {\n    const commit = debounce(() => {}, 10)\n\n    return commit\n}`,
            errors: [{ messageId: "missingCleanup", data: { name: "debounce" } }],
        },
        {
            name: "pending answers never aborted (29045eb)",
            filename: "src/features/ama/create-conversation.ts",
            code: `export function createAmaConversation() {\n    const ask = () => {\n        const controller = new AbortController()\n\n        return controller.signal\n    }\n\n    return ask\n}`,
            errors: [{ messageId: "missingCleanup", data: { name: "new AbortController" } }],
        },
        {
            name: "interval never cleared",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    onSettled(() => {\n        setInterval(tick, 60000)\n    })\n}`,
            errors: [{ messageId: "missingCleanup", data: { name: "setInterval" } }],
        },
        {
            name: "effect that returns a value is not a cleanup",
            filename: "src/features/log/toc.tsx",
            code: `export function Toc() {\n    createEffect(\n        () => 1,\n        (value) => {\n            const observer = new IntersectionObserver(() => {})\n\n            return value.length\n        },\n    )\n}`,
            errors: [{ messageId: "missingCleanup", data: { name: "new IntersectionObserver" } }],
        },
        {
            name: "timer primitive inside onSettled halts reactivity (36d300b)",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    onSettled(() => {\n        createTimer(() => setNight(true), 60000, setInterval)\n    })\n}`,
            errors: [{ messageId: "cleanupInForbiddenScope", data: { name: "createTimer", scope: "onSettled" } }],
        },
        {
            name: "pausable timer inside onSettled halts reactivity",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    onSettled(() => {\n        const timer = makePausableTimer(tick, 150)\n        timer.start()\n    })\n}`,
            errors: [{ messageId: "cleanupInForbiddenScope", data: { name: "makePausableTimer", scope: "onSettled" } }],
        },
        {
            name: "timer primitive inside createTrackedEffect halts reactivity",
            filename: "src/features/footer/footer.tsx",
            code: `export function Footer() {\n    createTrackedEffect(() => {\n        createTimer(tick, 150, setInterval)\n    })\n}`,
            errors: [
                { messageId: "cleanupInForbiddenScope", data: { name: "createTimer", scope: "createTrackedEffect" } },
            ],
        },
    ],
})
