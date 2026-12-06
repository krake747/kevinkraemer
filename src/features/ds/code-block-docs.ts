import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_CODE_BLOCK_DOCS: DsAtomDocs = {
    usage: "Code Block holds text you run or read back, like a setup command or an error message. A title can name the context. Copy takes the whole block.",
    props: [
        {
            element: "Title",
            description: "Optional. Ours says terminal.",
        },
        {
            element: "Lines",
            points: [
                "Line numbers are optional. They count from one.",
                "Long lines scroll sideways unless wrapping is switched on.",
            ],
        },
        {
            element: "Buttons",
            points: [
                "Copy takes the whole block.",
                "Wrap folds long lines instead of scrolling them.",
                "Both hide when the browser cannot reach the clipboard.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Keep every snippet runnable as shown. A snippet that does not run wastes the trip.",
        },
        {
            kind: "do",
            text: "Keep lines short enough to read without scrolling.",
        },
        {
            kind: "dont",
            text: "A code block never explains. The explanation lives beside it, in prose.",
        },
        {
            kind: "dont",
            text: "Never put a sentence in a code block. If it reads like prose, it is not code.",
        },
    ],
}
