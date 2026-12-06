import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_CODE_BLOCK_DOCS: DsAtomDocs = {
    usage: "Code Block shows text you run or read back: a setup command, an error shape. A title names the context when one helps. The copy button takes the whole thing.",
    props: [
        {
            element: "Title",
            description: "Optional. The specimen calls its context terminal.",
        },
        {
            element: "Lines",
            points: [
                "Line numbers count the lines for reference.",
                "Long lines scroll sideways unless wrapping is switched on.",
            ],
        },
        {
            element: "Buttons",
            points: [
                "Copy takes the whole block.",
                "Wrap folds long lines instead of scrolling them.",
                "Both appear only where the browser allows copying.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Code blocks hold runnable or reference text: commands and error shapes.",
        },
        {
            kind: "do",
            text: "Keep every snippet runnable as shown.",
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
