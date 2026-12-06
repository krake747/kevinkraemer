import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_BADGE_DOCS: DsAtomDocs = {
    usage: "A badge names something small: a language in a project stack, a tag under a log entry. Most are plain labels. On the logs index each tag is also a link to its search page, so the same shape does two jobs.",
    props: [
        {
            element: "Label",
            description: "One or two words. A sentence belongs in the body, where it has room to explain itself.",
        },
        {
            element: "Looks",
            points: [
                "Neutral is grey on no fill, for lists where nothing needs to stand out.",
                "Emerald is the one signal. A page full of green badges has no signal left.",
            ],
        },
        {
            element: "Links",
            description:
                "A badge is a label until it navigates. Tags under a log entry link to search; the status note in a header links off-site.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "A badge names something. If pressing it does something, it is a button or a link.",
        },
        {
            kind: "do",
            text: "Pick the one badge that matters and leave the rest grey. When two shout, neither is heard.",
        },
        {
            kind: "dont",
            text: "A badge with no information is a sticker. Delete it.",
        },
    ],
}
