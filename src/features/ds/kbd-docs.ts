import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_KBD_DOCS: DsAtomDocs = {
    usage: "Kbd names a key on your keyboard. You meet it in hints: the arrows that move through the palette, the key that opens it.",
    props: [
        {
            element: "Label",
            description:
                "The key, spelled the way it reads on your keyboard. You see Command on a Mac, Control elsewhere.",
        },
        {
            element: "Looks",
            points: ["A frame around the key. Nothing else.", "Keys pressed together stay together."],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "The word beside it says the job.",
        },
        {
            kind: "do",
            text: "The hint shows your keys.",
        },
        {
            kind: "dont",
            text: "The key inside a button is a label, not the action. Press the button, not the key.",
        },
        {
            kind: "dont",
            text: "The frame never changes. A key without it is plain text.",
        },
    ],
}
