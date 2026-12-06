import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_INPUT_DOCS: DsAtomDocs = {
    usage: "Input takes your words. You type here and the page answers underneath. Same box for search and ask, because I did not want two boxes to maintain. The dollar sign says terminal; the frame says type here.",
    props: [
        {
            element: "Label",
            description: "The $ shows where to start. The grey hint suggests what to try.",
        },
        {
            element: "Typing",
            points: [
                "Text stays large enough that phones never zoom in to read it.",
                "Focus is a green frame and ring, never an invisible outline.",
                "The keyboard adapts to the job. Searching gets a search key. Asking gets a send key.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Inputs only ever take words. Links move you. Toggles filter.",
        },
        {
            kind: "do",
            text: "Every input has a label, so screen readers announce it before you type.",
        },
        {
            kind: "dont",
            text: "To filter the logs you press a tag instead of typing one. Fixed options are toggles.",
        },
        {
            kind: "dont",
            text: "If you cannot type it, it is not on this site. That means no checkboxes, radios, or dropdowns.",
        },
    ],
}
