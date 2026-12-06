import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_INPUT_DOCS: DsAtomDocs = {
    usage: "Input takes your words. You type, and the page answers underneath. Search and ask share the same box because I did not want two to maintain. The dollar sign says terminal; the frame says type here.",
    props: [
        {
            element: "Label",
            description: "The dollar sign marks the start, and the grey hint suggests what to try.",
        },
        {
            element: "Typing",
            points: [
                "Text stays at 16 pixels, so phones do not zoom when the field takes focus.",
                "Tab in, and a green ring marks where the caret lands.",
                "The keyboard adapts: a search key for search, a send key for ask.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Inputs take words. Movement and filtering belong to links and toggles.",
        },
        {
            kind: "do",
            text: "Every input has a label, so a screen reader announces the job before you type.",
        },
        {
            kind: "dont",
            text: "You do not type a tag to filter the logs. You press it. Typing is for asking, not for picking from a list.",
        },
        {
            kind: "dont",
            text: "Nothing fixed hides in a menu. Links and toggles sit in the open, where you can see them.",
        },
    ],
}
