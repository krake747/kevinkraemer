import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TOGGLE_DOCS: DsAtomDocs = {
    usage: "Toggle filters a list. On the logs page every tag is a toggle. Press one and the list narrows. Press again and it widens back out. The words never change. The green frame tells you it is on.",
    props: [
        {
            element: "Label",
            description: "The tag name. It stays the same whether on or off, because the frame carries the state.",
        },
        {
            element: "On and off",
            points: [
                "Off is a grey frame. Hovering tints it, but nothing claims to be on.",
                "On is the same frame in emerald. It means the filter is applied to the list in front of you.",
            ],
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Toggles only filter lists. You will meet them on the logs page and nowhere else.",
        },
        {
            kind: "do",
            text: "The words stay put. Only the frame changes.",
        },
        {
            kind: "dont",
            text: "A toggle never takes you anywhere. If it does not narrow the logs list, it does not belong here.",
        },
        {
            kind: "dont",
            text: "A toggle never acts. Anything that acts once, with no on-off state, is a button.",
        },
    ],
}
