import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_INPUT_DOCS: DsAtomDocs = {
    usage: "Input takes your words. You type here and the page answers underneath. Same box for search and ask, because I did not want two boxes to maintain. The dollar sign says terminal. The frame says type here.",
    props: [
        {
            element: "Label",
            description: "The dollar sign marks the start. The grey hint suggests what to try.",
        },
        {
            element: "Typing",
            points: [
                "Text stays large enough that phones never zoom in to read it.",
                "Tab into the box and a green ring marks where typing lands.",
                "The keyboard adapts to the job. Searching gets a search key. Asking gets a send key.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Inputs only take words. If the job is to move or filter, it belongs to a link or a toggle.",
        },
        {
            kind: "do",
            text: "Every input has a label, so screen readers announce it before you type.",
        },
        {
            kind: "dont",
            text: "To filter the logs you press a tag instead of typing one. Typing is for questions, not for picking from a list.",
        },
        {
            kind: "dont",
            text: "If you cannot type it, it is not on this site. Anything fixed lives in the open as a link or a toggle, not in a menu.",
        },
    ],
}
