import type { DsAtomDocs } from "@features/ds/button-docs"

export const DS_COMMAND_DOCS: DsAtomDocs = {
    usage: "Command is the palette. It opens with the pages, then the actions, then whatever the search finds. Type and the list narrows, Enter runs the highlighted row. When nothing matches it says so, instead of showing a dead list.",
    props: [
        {
            element: "Dialog",
            description:
                "The modal shell. It takes the open state and the initial focus, with the title and the palette as children.",
        },
        {
            element: "Title",
            description: "The accessible name. It stays visually hidden and is passed as a child of the dialog.",
        },
        {
            element: "Input row",
            description: "The dollar prompt row. It wraps the query input and keeps the border and focus behaviour.",
        },
        {
            element: "Input",
            description: "The query. Typing narrows the list below it. Name it with an aria-label so agents find it.",
        },
        {
            element: "Rows",
            points: [
                "One row per action, each with a stable machine-readable value.",
                "Enter runs the highlighted value through onAction.",
            ],
        },
        {
            element: "Groups",
            description:
                "Each group carries a terminal label, $ ls pages/ for example. Groups and separators vanish when filtering empties them.",
        },
        {
            element: "Separator",
            description: "A hairline between groups. It only shows while both sides have rows.",
        },
        {
            element: "Shortcut",
            description:
                "Platform keys for one row, set with shortcut and shown right-aligned. The keys run their row even while hidden.",
        },
        {
            element: "Empty",
            description: "The no-match line. It shows only when the filter removes every row.",
        },
    ],
    practices: [
        {
            kind: "do",
            text: "Every row answers Enter with an action. A row that does nothing is decoration.",
        },
        {
            kind: "do",
            text: "Values stay stable for agents and handlers; labels are for readers.",
        },
        {
            kind: "dont",
            text: "A list that never filters is a menu, not a command palette.",
        },
        {
            kind: "dont",
            text: "Never hide the empty state. No match is an answer, not a blank.",
        },
    ],
}
