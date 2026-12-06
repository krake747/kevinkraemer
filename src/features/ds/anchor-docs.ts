import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_ANCHOR_DOCS: DsAtomDocs = {
    usage: "A link leaves the page. The label is the destination, so it has to make sense on its own: 'read the log about islands' still works in a screen reader's list of links. A button changes the page you are on. If pressing it does not navigate, it is not a link.",
    props: [
        {
            element: "Label",
            description:
                "The destination in plain words. Screen readers can pull every link into one list, so the text has to work without the sentence around it.",
        },
        {
            element: "Looks",
            points: [
                "Prose is the default: green and underlined, inheriting the type around it.",
                "Mono is the green link for cards and panels, where it sets the mono face itself.",
                "Muted is the stone link for secondary destinations. Chrome and email addresses turn the underline off.",
            ],
        },
        {
            element: "Size",
            description:
                "Four steps. Use xs for chrome, sm for rows and panels, base for body copy, and 2xl for a case-file name.",
        },
        {
            element: "Underline",
            description:
                "On by default, because most links sit inside a sentence or a row. Turn it off where the link is chrome or the underline would land under an icon.",
        },
        {
            element: "New tab",
            description:
                "Off-site links take external. The component opens the tab and appends the hidden note for screen readers, so nobody has to remember either half. Same-site files that should skip the router keep rel external.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "A link navigates. If the page changes in place, it is a button.",
        },
        {
            kind: "do",
            text: "Write the destination, not the gesture. 'Read the log' beats 'click here', especially out of context.",
        },
        {
            kind: "do",
            text: "The focus ring is the browser's. Do not remove it to make a link blend in.",
        },
        {
            kind: "dont",
            text: "Do not add a fourth variant for one page. If prose, mono, and muted do not fit, the design is missing a job, and that is a design conversation.",
        },
        {
            kind: "dont",
            text: "Do not restyle a link at the call site. Variant, size, and underline set family, scale, decoration, and hover. A class on top creates a second recipe nobody documented.",
        },
    ],
}
