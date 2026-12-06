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
    usage: "Button does something to the page in front of you. It clears a search or copies an answer. A control that only moves you to another page is a link, not a button.",
    props: [
        {
            element: "Label",
            description: "A verb describing the action. The label says what happens before you press it.",
        },
        {
            element: "Looks",
            points: [
                "Primary is a solid fill, the loudest thing on screen. It marks the single action that matters most.",
                "Secondary has a thin frame. It handles utility work like copying and dismissing.",
                "Ghost is text only, for buttons that sit straight on the page.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "A button acts on this page. That is why it never links anywhere.",
        },
        {
            kind: "do",
            text: "The solid fill marks the one action that matters most. A second primary takes that job away.",
        },
        {
            kind: "dont",
            text: "Nothing is greyed out. If you cannot use it right now, it is not on the page. A missing action is clearer than a dead one.",
        },
    ],
}
