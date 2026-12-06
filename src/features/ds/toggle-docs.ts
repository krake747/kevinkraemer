import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TOGGLE_DOCS: DsAtomDocs = {
    usage: "Toggle filters the list in front of you. Every tag on the logs page is one: press it and the list narrows, press again and it opens back up. The label never changes; the frame does the talking, grey when off and green when on.",
    props: [
        {
            element: "Label",
            description: "The tag name. It stays put when the toggle flips, because the frame carries the state.",
        },
        {
            element: "On and off",
            points: [
                "Off is a grey frame. Hover tints it; nothing claims to be on.",
                "On is the same frame in emerald, meaning this filter is applied to the list in front of you.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Toggles filter lists. On this site that means the logs page, nowhere else.",
        },
        {
            kind: "do",
            text: "The words stay put when the state flips. Only the frame changes.",
        },
        {
            kind: "dont",
            text: "If it takes you to another page, it is a link. A toggle only narrows the list in front of you.",
        },
        {
            kind: "dont",
            text: "If it acts once and has no second state, it is a button.",
        },
    ],
}
