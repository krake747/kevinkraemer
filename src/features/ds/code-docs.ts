import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_CODE_DOCS: DsAtomDocs = {
    usage: "Inline code is for text you copy exactly, like a command, a file name, or a header key. It should survive the trip to a terminal unchanged. If you would not paste it, it does not need the tint.",
    props: [
        {
            element: "Label",
            description: "The exact characters. Case, spacing, and punctuation are part of the meaning.",
        },
        {
            element: "Looks",
            description:
                "Mono on a tinted ground, in green, so it reads as a different kind of text rather than emphasis.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Use it wherever the reader has to reproduce the text exactly.",
        },
        {
            kind: "do",
            text: "Commands you type and names you send both belong here.",
        },
        {
            kind: "dont",
            text: "It is not a highlighter. A tinted word with no exact meaning pulls the eye for nothing.",
        },
        {
            kind: "dont",
            text: "Body copy never sits on tint. If it reads like a sentence, it is prose.",
        },
    ],
}
