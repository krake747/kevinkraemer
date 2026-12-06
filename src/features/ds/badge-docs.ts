import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_BADGE_DOCS: DsAtomDocs = {
    usage: "Badge labels something on the page. Use it for short classifying labels: stack tech on a project, tags on a log entry, a status note in a header. It never acts. A label that links renders as an anchor; a control that changes something is a Button and a filter toggle is a Chip.",
    importSource: "@ui/badge",
    importSnippet: 'import { Badge } from "@ui/badge"',
    props: [
        {
            element: "children",
            description: "Required. The short visible label. It doubles as the accessible name.",
        },
        {
            element: "Variant",
            points: [
                "Default. neutral is a quiet framed label for static lists like project stacks.",
                "emerald is the single signal. Reserve it for the label that must catch the eye, within the screen-wide emerald cap.",
            ],
        },
        {
            element: "Links",
            points: [
                "Static by default. A span badge never shows link styling, even on hover.",
                "Link it only through render as an a, as log tags do for their search links. Hover and hit area apply to the anchor automatically.",
                "Off-site links take target={{ kind: external }}: a new tab plus the sr-only note, with no call-site attrs.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Reserve Badge for short labels: tech, tags, status. Text that wraps to a sentence is body copy, not a badge.",
        },
        {
            kind: "do",
            text: "Use neutral for static labels and emerald for the label that must catch the eye.",
        },
        {
            kind: "do",
            text: "Render a linking badge as an anchor through render, pointing at the destination: a tag to its search page, a status to the off-site page.",
        },
        {
            kind: "dont",
            text: "Style a span to look like a link. If it navigates, render it as an a so the hover and hit area apply.",
        },
        {
            kind: "dont",
            text: "Use a badge for actions or filter toggles. Actions are Buttons and filter state is a Chip.",
        },
        {
            kind: "dont",
            text: "Restyle variants at the call site. Two variants only, no call-site color.",
        },
    ],
}
