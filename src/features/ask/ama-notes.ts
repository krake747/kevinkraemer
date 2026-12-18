import type { NoteStore } from "@core/ask/note-store"
import type { BackgroundNote } from "@core/ask/tape"
import * as v from "valibot"

type AmaNotesDatabase = {
    prepare: (query: string) => {
        all: () => Promise<{ results: unknown[] }>
    }
}

const AmaNoteRowSchema = v.object({
    id: v.string(),
    title: v.string(),
    description: v.string(),
    body: v.string(),
})

const SELECT_AMA_NOTES = "SELECT id, title, description, body FROM ama_notes ORDER BY id"

async function readAmaNotes(db: AmaNotesDatabase | undefined): Promise<readonly BackgroundNote[]> {
    if (db === undefined || db === null) {
        return []
    }
    try {
        const { results } = await db.prepare(SELECT_AMA_NOTES).all()

        return v.parse(v.array(AmaNoteRowSchema), results)
    } catch (error) {
        console.error("ama notes query failed", error)

        return []
    }
}

export function createD1NoteStore(db: AmaNotesDatabase | undefined): NoteStore {
    return {
        askNotes: () => readAmaNotes(db),
    }
}
