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
            element: "Intent",
            description:
                "quiet for standalone commands, muted for utility actions that must not compete with the content, link for actions inside prose or empty states.",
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
            text: "Use the link intent for actions inside prose or empty states, where a framed button would break the reading line.",
        },
        {
            kind: "dont",
            text: "Use a button for navigation. If it only takes the visitor to another page, use an Anchor instead.",
        },
        {
            kind: "dont",
            text: "Use the muted intent for the main command in a view. Muted is for utility actions that must not compete.",
        },
    ],
}
