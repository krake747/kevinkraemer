export type DsPropRow = {
    element: string
    description?: string
    points?: readonly string[]
}

export type DsPractice = {
    kind: "do" | "dont"
    text: string
}

export type DsAtomDocs = {
    usage: string
    props: readonly DsPropRow[]
    practices: readonly DsPractice[]
}

export const DS_BUTTON_DOCS: DsAtomDocs = {
    usage: "Button changes the page in front of you. It clears a search, copies a command, or sends a question. The URL stays where it was. A control that moves you somewhere else is a link, even when it looks like a button.",
    props: [
        {
            element: "Label",
            description:
                "A verb for the action. The label should tell you what happens before you press it, not after.",
        },
        {
            element: "Looks",
            points: [
                "Primary is a solid fill, the loudest thing on the page, and it belongs to the one action that matters most.",
                "Secondary has a thin frame and handles utility work like copying or dismissing.",
                "Ghost is text only. It sits straight on the page where a frame would add noise.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "A button acts on this page. The URL stays put.",
        },
        {
            kind: "do",
            text: "One primary per page. Two solid fills compete, and the reader has to guess which one you meant.",
        },
        {
            kind: "dont",
            text: "There is no disabled state. If an action cannot run, leave it off the page. A greyed button invites a click that goes nowhere and explains nothing.",
        },
    ],
}
