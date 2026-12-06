import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_SURFACES_DOCS: DsAtomDocs = {
    usage: "A surface is either open text or one framed panel. Never both, and never a third thing. A shadow would only repeat what the border already said.",
    props: [
        {
            element: "Hairlines",
            description:
                "Hairlines divide one thing from the next. Panels hold a group. Both draw kk-line at a single pixel.",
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
            text: "Divide with a hairline, contain with a panel.",
        },
        {
            kind: "dont",
            text: "No shadows. Depth comes from the frame and the ground behind it, not from blur.",
        },
        {
            kind: "dont",
            text: "Four grounds carry the whole site. A fifth is a new surface the system did not agree to.",
        },
    ],
}
