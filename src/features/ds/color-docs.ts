import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_COLOR_DOCS: DsAtomDocs = {
    usage: "Stone carries every word. Emerald interrupts, and only where it counts. Amber waits for a warning that has not happened yet.",
    props: [
        {
            element: "Emerald cap",
            description:
                "One screen holds a tenth of emerald at most, spent on toggles, badges, and focus. Past that the signal is noise.",
        },
        {
            element: "Dark mode",
            description: "Every ground and every text step has a dark twin. Nothing hard-codes either side.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Spend emerald like it costs something. The cap is the budget.",
        },
        {
            kind: "do",
            text: "Text stays on the stone scale, never emerald body copy.",
        },
        {
            kind: "do",
            text: "Take steps from the ramp. Nothing lives between 600 and 700.",
        },
        {
            kind: "dont",
            text: "Never hard-code a color the tokens already name.",
        },
        {
            kind: "dont",
            text: "Never ship a second signal hue. One signal is the system.",
        },
    ],
}
