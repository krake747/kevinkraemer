import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_ICON_DOCS: DsAtomDocs = {
    usage: "Icon draws the small marks around a label: the arrow that moves on, the rss mark that subscribes.",
    props: [
        {
            element: "Grid",
            description: "One 24-pixel grid, so the set reads as one family. Same stroke, inherited color.",
        },
        {
            element: "Screen readers",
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
            text: "Icons take their size from where they sit, so the same glyph works in a hint or a heading.",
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
