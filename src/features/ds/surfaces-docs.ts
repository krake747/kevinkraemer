import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_SURFACES_DOCS: DsAtomDocs = {
    usage: "Every surface is open text or one framed panel. A shadow would repeat what the frame already says.",
    props: [
        {
            element: "Hairlines",
            description:
                "Hairlines divide one thing from the next. Panels contain a group, and both draw with kk-line at one pixel.",
        },
        {
            element: "Tint",
            description: "Tint backs code and hover washes, never text.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Frame once, or leave it open. Two frames split what one should hold.",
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
