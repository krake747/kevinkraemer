import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_KBD_DOCS: DsAtomDocs = {
    usage: "A keyboard key appears in hints. When a shortcut earns a mention, the hint shows the key and a word beside it says what happens.",
    props: [
        {
            element: "Label",
            description:
                "The key, spelled the way it reads on your keyboard. You see Command on a Mac, Control elsewhere.",
        },
        {
            element: "Looks",
            points: ["A thin frame around the key. Nothing else.", "Keys pressed together stay together."],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "The word beside the key says the job.",
        },
        {
            kind: "do",
            text: "The hint spells the keys your machine actually has, Command or Control.",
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
