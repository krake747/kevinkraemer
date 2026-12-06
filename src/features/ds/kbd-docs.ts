import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_KBD_DOCS: DsAtomDocs = {
    usage: "Keyboard keys appear in hints: the key on one side, the job on the other. Only a shortcut worth learning gets a mention, because a key with no job is noise.",
    props: [
        {
            element: "Label",
            description: "The key spelled the way your keyboard spells it. Command on a Mac, Control elsewhere.",
        },
        {
            element: "Looks",
            description:
                "A thin frame, no fill. Keys pressed together sit in one group, so mod+K reads as one shortcut.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "The word beside the key says the job. The key alone expects you to know it.",
        },
        {
            kind: "do",
            text: "Let the platform decide. Do not print Ctrl on a Mac because it was easier.",
        },
        {
            kind: "dont",
            text: "In a button, the key is a label. The button is what you press.",
        },
        {
            kind: "dont",
            text: "The frame never changes. A key without it is plain text.",
        },
    ],
}
