import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_ICON_DOCS: DsAtomDocs = {
    usage: "Icon draws the small pictures: an arrow that moves, a mark that feeds. Every icon shares one grid, one stroke, and the current text color.",
    props: [
        {
            element: "Grid",
            description: "One 24-pixel grid. Same stroke, inherited color.",
        },
        {
            element: "Silence",
            description: "Hidden from screen readers by default. The words beside an icon do the talking.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Icons never travel alone. A word beside them says what they mean.",
        },
        {
            kind: "do",
            text: "Icons take size and color from context. Set both where they sit.",
        },
        {
            kind: "dont",
            text: "Never put meaning in an icon alone. Without its word, it is decoration.",
        },
        {
            kind: "dont",
            text: "An icon never brings its own color. It inherits the text around it.",
        },
    ],
}
