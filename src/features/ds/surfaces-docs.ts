import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_SURFACES_DOCS: DsAtomDocs = {
    usage: "Four grounds carry every surface. Open text or one framed panel. Never a shadow.",
    props: [
        {
            element: "Hairlines",
            description: "One-pixel rules divide; panels contain. Both use kk-line.",
        },
        {
            element: "Tint",
            description: "Tint backs code and hover washes, never text.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Frame once, or leave it open.",
        },
        {
            kind: "do",
            text: "Divide with hairlines, contain with panels.",
        },
        {
            kind: "dont",
            text: "The site has no shadows. Depth comes from frames, not blur.",
        },
        {
            kind: "dont",
            text: "Never invent a fifth ground. Four carry the whole site.",
        },
    ],
}
