import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_SLIDER_DOCS: DsAtomDocs = {
    usage: "Slider sets a number you judge by eye, like the bend of a curve. You drag the thumb until the page looks right, then read the number back. No page ships one yet. The first parameter with no exact answer will need it.",
    props: [
        {
            element: "Field",
            description:
                "Wrap the slider in Field and put FieldLabel in the row above the control. FieldLabel names the thumb; Slider takes no label prop.",
        },
        {
            element: "Root",
            description: "Holds the value and the form input. The label row and the rail go inside it.",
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
                "The square you drag. The real range input hides inside it, and the focus ring goes on the square.",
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
            text: "Use a slider when the eye can judge the value.",
        },
        {
            kind: "do",
            text: "Show the number. A thumb position is a feeling; the readout is the fact.",
        },
        {
            kind: "do",
            text: "Name every thumb. One thumb takes FieldLabel; a range gets 'Minimum' and 'Maximum'.",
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
