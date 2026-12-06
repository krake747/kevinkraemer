import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_TOGGLE_DOCS: DsAtomDocs = {
    usage: "Toggle filters a list. On the logs page every tag is a toggle. Press one and the list narrows. Press again and it widens back out. The words never change; the green frame is what tells you it is on.",
    props: [
        {
            element: "Label",
            description:
                "The tag name. Identical on and off, so the state can be announced without the words shifting.",
        },
        {
            element: "On and off",
            points: [
                "Off is a quiet frame with a hover hint.",
                "On is the green frame. It means the filter is applied to the list in front of you.",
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
            text: "A toggle never takes you anywhere. Anything that only moves you to another page is a link.",
        },
        {
            kind: "dont",
            text: "A toggle never acts. Anything that does something without an on-off state is a button.",
        },
    ],
}
