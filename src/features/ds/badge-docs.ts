import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_BADGE_DOCS: DsAtomDocs = {
    usage: "Badge is a short name for something on the page. It says which tech a project uses and which tags a log entry carries. It never acts. Most badges sit still; a few are links, and those behave exactly like links.",
    props: [
        {
            element: "Label",
            description: "A word or two, never a sentence. Anything longer is body copy, not a badge.",
        },
        {
            element: "Looks",
            points: [
                "Neutral is grey type on no fill. It is for lists where nothing needs to shout.",
                "Green is the single signal, kept for the one label that must catch your eye.",
            ],
        },
        {
            element: "Links",
            points: [
                "A badge sits still unless it navigates. Tags under a log entry link to their search page.",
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
            text: "Green means look here. Exactly one label earns it.",
        },
        {
            kind: "dont",
            text: "Badges never act. Doing is for buttons; filtering is for toggles.",
        },
        {
            kind: "dont",
            text: "A badge never decorates. A label with no information is absent.",
        },
    ],
}
