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
            description: "A verb describing the action. The words say what happens before anything is pressed.",
        },
        {
            element: "Looks",
            points: [
                "Primary is a solid fill, the loudest thing on screen, kept for the single action that matters most.",
                "Secondary has a quiet frame for utility work like copying and dismissing.",
                "Ghost is text only, the default when no surface is needed.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Buttons change something where you stand.",
        },
        {
            kind: "do",
            text: "The solid fill marks the single most important action in a view.",
        },
        {
            kind: "dont",
            text: "Buttons never take you anywhere. Anything that only moves you is a link.",
        },
        {
            kind: "dont",
            text: "Nothing here is ever greyed out. An unavailable action is absent instead of disabled.",
        },
    ],
}
