import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_ICON_DOCS: DsAtomDocs = {
    usage: "Icons here are punctuation, not illustrations: an arrow after 'read more', the rss mark beside 'subscribe'. One grid and one stroke weight make a mail icon and a hash icon look like relatives.",
    props: [
        {
            element: "Grid",
            description:
                "A 24-pixel grid with one stroke weight and inherited color. That is why the set reads as one family instead of a pile of downloads.",
        },
        {
            element: "Screen readers",
            description:
                "Hidden from screen readers by default. The words beside an icon do the talking, which is also why an icon alone is never enough.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Pair every icon with a word. The word carries the meaning; the icon makes it faster to scan.",
        },
        {
            kind: "do",
            text: "Icons take their size from context, so the same glyph works in a hint or a heading.",
        },
        {
            kind: "dont",
            text: "An icon alone is decoration. A screen reader gets nothing from it, and half the readers miss the point.",
        },
        {
            kind: "dont",
            text: "An icon never brings its own color. It inherits the text around it, which keeps emerald meaningful.",
        },
    ],
}
