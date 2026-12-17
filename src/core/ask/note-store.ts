import type { BackgroundNote } from "@core/ask/tape"

export type NoteStore = {
    askNotes: () => Promise<readonly BackgroundNote[]>
}

export const emptyNoteStore: NoteStore = {
    askNotes: async () => [],
}
