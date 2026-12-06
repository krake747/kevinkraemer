import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_COLOR_DOCS: DsAtomDocs = {
    usage: "Stone carries every word. Emerald is the interruption, saved for the places that need it. Amber is waiting for a warning that has not happened yet.",
    props: [
        {
            element: "Emerald cap",
            description:
                "Keep emerald to about a tenth of the screen. It goes on toggles, badges, and focus rings. Past that the signal turns into noise.",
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
            text: "Text stays on the stone scale, never emerald body copy. Emerald everywhere means signal nowhere.",
        },
        {
            kind: "do",
            text: "Take steps from the ramp. Do not invent a shade between 600 and 700.",
        },
        {
            kind: "dont",
            text: "Never hard-code a color the tokens already name.",
        },
        {
            kind: "dont",
            text: "Never add a second signal hue. One signal is the system.",
        },
    ],
}
