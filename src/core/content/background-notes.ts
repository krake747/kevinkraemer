import type { BackgroundNote } from "@core/content/model"

export function validateNoteLinks(notes: readonly { id: string; links: readonly string[] }[]): string[] {
    const ids = new Set(notes.map((note) => note.id))
    const errors: string[] = []
    for (const note of notes) {
        for (const link of note.links) {
            if (link === note.id) {
                errors.push(`note ${note.id} links to itself`)
            } else if (!ids.has(link)) {
                errors.push(`note ${note.id} links to unknown note ${link}`)
            }
        }
    }

    return errors
}

export type NoteStore = {
    aboutNotes: () => readonly BackgroundNote[]
    askNotes: () => readonly BackgroundNote[]
}

function compareNotes(noteA: BackgroundNote, noteB: BackgroundNote): number {
    if (noteA.order !== noteB.order) {
        return noteA.order - noteB.order
    }

    return noteA.id < noteB.id ? -1 : noteA.id > noteB.id ? 1 : 0
}

export function createBundleNoteStore(notes: readonly BackgroundNote[]): NoteStore {
    const about = notes.filter((note) => note.visibility === "about").toSorted(compareNotes)
    const ask = notes.filter((note) => note.visibility === "ama")

    return {
        aboutNotes: () => about,
        askNotes: () => ask,
    }
}
