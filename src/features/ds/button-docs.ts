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
    importSource: string
    importSnippet: string
    props: readonly DsPropRow[]
    practices: readonly DsPractice[]
}

export const DS_BUTTON_DOCS: DsAtomDocs = {
    usage: "Button triggers an action when pressed. Use it for actions that change something on this page: clearing a search, copying an answer, retrying a failed load. It never navigates. A control that only takes the visitor to another page is an Anchor.",
    importSource: "@ui/button",
    importSnippet: 'import { Button } from "@ui/button"',
    props: [
        {
            element: "children",
            description: "Required. The visible text describing the action. It doubles as the accessible name.",
        },
        {
            element: "Variant",
            points: [
                "primary is an inverted solid fill, the loudest element on screen.",
                "secondary adds a hairline frame, transparent at rest with a tint wash on hover.",
                "Default. ghost is text only, with no frame or fill.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Reserve Button for actions that change something on this page: submit, clear, copy, retry.",
        },
        {
            kind: "do",
            text: 'Write labels that describe the action ("Clear search", "Copy answer"), not vague labels like "OK" or "Click here".',
        },
        {
            kind: "do",
            text: "Use the secondary variant for utility actions that deserve a surface: copy, dismiss, retry, clear.",
        },
        {
            kind: "do",
            text: "Reserve primary for the single most important action in a view. If everything is primary, nothing is.",
        },
        {
            kind: "dont",
            text: "Use a button for navigation. If it only takes the visitor to another page, use an Anchor instead.",
        },
        {
            kind: "dont",
            text: "Use the secondary variant for the main command in a view. Secondary is for utility actions that must not compete.",
        },
    ],
}
