export type DsAnatomyRow = {
    element: string
    description: string
}

export type DsPractice = {
    kind: "do" | "dont"
    text: string
}

export type DsAtomDocs = {
    usage: string
    importSource: string
    importSnippet: string
    anatomy: readonly DsAnatomyRow[]
    practices: readonly DsPractice[]
}

export const DS_BUTTON_DOCS: DsAtomDocs = {
    usage: "Button triggers an action when pressed. Use it for commands that change something on this page: clearing a search, copying an answer, retrying a failed load. It never navigates. A control that only takes the visitor to another page is an Anchor.",
    importSource: "@ui/button",
    importSnippet: 'import { Button } from "@ui/button"',
    anatomy: [
        {
            element: "children",
            description: "Required. The visible text describing the action. It doubles as the accessible name.",
        },
        {
            element: "Variant",
            description:
                "ghost for standalone commands and empty-state actions, secondary for the command that carries the view, primary reserved for the single action that matters most.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Reserve Button for actions that change something here: submit, clear, copy, retry.",
        },
        {
            kind: "do",
            text: 'Write labels that describe the action ("Clear search", "Copy answer"), not vague labels like "OK" or "Click here".',
        },
        {
            kind: "do",
            text: "Use the secondary variant when the action is the reason the view exists: submit, retry, confirm.",
        },
        {
            kind: "dont",
            text: "Use a button for navigation. If it only takes the visitor to another page, use an Anchor instead.",
        },
        {
            kind: "do",
            text: "Reserve primary for the single most important action in a view. If everything is primary, nothing is.",
        },
        {
            kind: "dont",
            text: "Use the secondary variant for the main command in a view. Secondary is for utility actions that must not compete.",
        },
    ],
}
