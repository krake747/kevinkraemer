import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_SLIDER_DOCS: DsAtomDocs = {
    usage: "Slider sets a number you judge by eye, like the bend of a curve. You drag the thumb until the page looks right, then read the number back. No page ships one yet. It joins the kit because a parameter with no exact answer still needs a control that behaves the same everywhere.",
    props: [
        {
            element: "Field",
            description:
                "Wrap the slider in Field and put FieldLabel in the row above the control. The label names the thumb; Slider does not take a label prop.",
        },
        {
            element: "Root",
            description:
                "Holds the value and the form input. It wraps the whole control, so the label row and the rail stay together.",
        },
        {
            element: "Value",
            description:
                "The formatted number, or a range joined with an en dash. Put it at the end of the label row. It is a readout, not a field.",
        },
        {
            element: "Control",
            description:
                "The press area around the rail. It is taller than the rail, so a thumb is easy to catch, and a press anywhere on it jumps to that point.",
        },
        {
            element: "Track",
            description:
                "One hairline rail. The emerald fill runs from the minimum to the thumb, so the value reads as distance, not just a dot.",
        },
        {
            element: "Indicator",
            description:
                "The emerald fill. It runs from the minimum to a single thumb, or between the ends of a range.",
        },
        {
            element: "Thumb",
            description:
                "The square you drag. The real range input sits hidden inside it, which is why the focus ring is drawn on the square. Name it with the field label, or an aria-label when there is no room for one.",
        },
        {
            element: "Range",
            description:
                "Pass an array and one thumb per index. Each thumb gets its own aria-label, and the thumbs cannot pass each other.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Use a slider when the eye can judge the value. Curve shape, weight, threshold: drag until it looks right.",
        },
        {
            kind: "do",
            text: "Show the number. A thumb position is a feeling; the readout is the fact.",
        },
        {
            kind: "do",
            text: "Name every thumb. A single thumb takes the FieldLabel; a range names each one with aria-label, Minimum and Maximum.",
        },
        {
            kind: "dont",
            text: "Do not use a slider where the number has a legal exactness. Prices and dates go into Input.",
        },
        {
            kind: "dont",
            text: "Do not save on every step of a drag. Save when the pointer lifts, through onValueCommit.",
        },
    ],
}
