import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_CODE_BLOCK_DOCS: DsAtomDocs = {
    usage: "A code block is for text you run or compare letter for letter: a setup command, a stack trace. It can carry a title when the context is not obvious, and copy takes the whole block, not one line.",
    props: [
        {
            element: "Title",
            description: "Optional. Ours says terminal, because that is where these commands run.",
        },
        {
            element: "Lines",
            points: [
                "Line numbers are optional and count from one.",
                "Long lines scroll sideways unless wrapping is on.",
            ],
        },
        {
            element: "Buttons",
            points: [
                "Copy takes the whole block, not whatever you selected.",
                "Wrap folds long lines instead of making you scroll.",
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
            text: "Keep lines short enough to read without scrolling. Wrapping is a fallback, not a layout.",
        },
        {
            kind: "dont",
            text: "The explanation lives beside the block, in prose. Code that needs a paragraph inside it is the wrong shape.",
        },
    ],
}
