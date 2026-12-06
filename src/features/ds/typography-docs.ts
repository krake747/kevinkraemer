import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TYPOGRAPHY_DOCS: DsAtomDocs = {
    usage: "Body copy is Geist. Labels, inputs, and code are set in OpenMono, so the interface keeps the terminal voice. Three sizes cover the page.",
    props: [
        {
            element: "Measure",
            description: "Prose never exceeds its measure. Wide screens get whitespace, not wider lines.",
        },
        {
            element: "Figures",
            description: "Counts and dates set tabular so digits align.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Set body in Geist and chrome in OpenMono. Never the reverse.",
        },
        {
            kind: "do",
            text: "Keep one measure for all prose, so every page reads at the same pace.",
        },
        {
            kind: "dont",
            text: "Never add a fourth size. Three cover the page.",
        },
        {
            kind: "dont",
            text: "Body copy is never set in mono. Mono is the terminal voice.",
        },
    ],
}
