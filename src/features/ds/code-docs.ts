import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_CODE_DOCS: DsAtomDocs = {
    usage: "Inline code marks the words you type or read back exactly: a build command, a header name. What you see is what the machine expects.",
    props: [
        {
            element: "Label",
            description: "The exact words, letter for letter. Case and punctuation count.",
        },
        {
            element: "Looks",
            description: "Mono type on a tinted ground, in green.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Inline code appears wherever the reader must reproduce the text exactly.",
        },
        {
            kind: "do",
            text: "It covers commands you run and names you send.",
        },
        {
            kind: "dont",
            text: "Inline code never decorates. A tinted word with no exact meaning is plain text.",
        },
        {
            kind: "dont",
            text: "Body copy never sits on tint. If it reads like a sentence, it is not code.",
        },
    ],
}
