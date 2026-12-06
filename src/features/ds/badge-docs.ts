import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_BADGE_DOCS: DsAtomDocs = {
    usage: "Badge is a short name for something on the page. It says which tech a project uses or which tags a log entry carries. Most sit still. A few are links, and they open like any other link.",
    props: [
        {
            element: "Label",
            description: "A word or two, never a sentence. Anything longer is body copy, not a badge.",
        },
        {
            element: "Looks",
            points: [
                "Neutral is grey type with no fill. It is for lists where nothing needs to shout.",
                "Green is the single signal, kept for the one label that must catch your eye.",
            ],
        },
        {
            element: "Links",
            points: [
                "A badge is still unless it navigates. Tags under a log entry link to their search page.",
                "The status note in a header links off-site and opens a new tab.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "A badge only names something. If you can press it, it is something else.",
        },
        {
            kind: "do",
            text: "Green means look here. Exactly one label earns it. Two would be noise.",
        },
        {
            kind: "dont",
            text: "A badge never decorates. If the label carries no information, delete it.",
        },
    ],
}
