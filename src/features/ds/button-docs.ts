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
    usage: "Button does something to the page in front of you. It clears a search or copies an answer. It never takes you anywhere. A control that only moves you to another page is a link, not a button.",
    props: [
        {
            element: "Label",
            description: "A verb describing the action. The words say what happens before you press it.",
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
            text: "A button changes this page. It does not take you to the next one.",
        },
        {
            kind: "do",
            text: "The solid fill marks the single most important action on the page.",
        },
        {
            kind: "dont",
            text: "Buttons never take you anywhere. Anything that only moves you is a link.",
        },
        {
            kind: "dont",
            text: "Nothing here is ever greyed out. If you cannot use it right now, you will not see it.",
        },
    ],
}
