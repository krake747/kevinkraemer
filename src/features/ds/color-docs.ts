import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_COLOR_DOCS: DsAtomDocs = {
    usage: "Stone carries the text and the borders, and every ground sits on the same ramp. Emerald is the interruption, saved for links and live state. Amber is on the bench, waiting for a warning that actually needs it.",
    props: [
        {
            element: "Emerald cap",
            description:
                "Keep emerald near a tenth of the screen. Toggles, badges, focus rings; past that the signal becomes wallpaper.",
        },
        {
            element: "Dark mode",
            description: "Every ground and text step has a dark twin. Nothing hard-codes one side.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Spend emerald like it costs something. The tenth is the budget.",
        },
        {
            kind: "do",
            text: "Body stays on stone. Emerald body copy makes every link and every state feel equally urgent.",
        },
        {
            kind: "do",
            text: "Take the step the ramp gives you. Do not invent a shade between 600 and 700.",
        },
        {
            kind: "dont",
            text: "A raw hex is a color that will not follow dark mode. Use the token.",
        },
        {
            kind: "dont",
            text: "One signal hue. A second one is a second thing asking for the same attention.",
        },
    ],
}
