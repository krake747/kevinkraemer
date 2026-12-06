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
                "Prose is the default: green, softly underlined, sized to sit inside a paragraph without shouting.",
                "Channel and mono carry links inside cards and panels, where the surrounding type is already mono. Channel keeps the underline; mono drops it.",
                "Title is the big one, for a case-file name. Nav and subtle belong in chrome. Muted is the quiet second link on a page.",
            ],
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
            text: "Do not add an eighth variant for one page. If none of the seven fits, the design is missing a job, and that is a design conversation.",
        },
        {
            kind: "dont",
            text: "Do not restyle a link at the call site. The variant owns size, weight, underline, and hover. A class on top creates a second variant nobody documented.",
        },
    ],
}
