import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TYPOGRAPHY_DOCS: DsAtomDocs = {
    usage: "Geist reads the body. OpenMono works the chrome: labels and code. Three sizes, one measure.",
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
            text: "Keep one measure for all prose.",
        },
        {
            kind: "dont",
            text: "Never add a fourth size. Three cover the page.",
        },
        {
            kind: "dont",
            text: "Never set body copy in mono. Mono is the chrome voice.",
        },
    ],
}
