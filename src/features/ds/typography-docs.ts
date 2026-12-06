import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TYPOGRAPHY_DOCS: DsAtomDocs = {
    usage: "Geist carries the paragraphs; OpenMono carries the labels, inputs, and code. The split is deliberate: one voice for reading, one for operating. Three sizes do the rest.",
    props: [
        {
            element: "Measure",
            description: "Prose holds one measure. Wide screens get whitespace, not longer lines.",
        },
        {
            element: "Figures",
            description: "Counts and dates set tabular, so digits line up in a column.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Body in Geist, chrome in OpenMono. Never the reverse.",
        },
        {
            kind: "do",
            text: "Keep one measure across pages, so the reading pace does not change when you navigate.",
        },
        {
            kind: "dont",
            text: "No fourth size. Chrome, secondary, body; if a new size feels necessary, the hierarchy is already broken.",
        },
        {
            kind: "dont",
            text: "Body copy in mono turns an essay into a terminal log. Mono is for the interface.",
        },
    ],
}
