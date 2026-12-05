import { createBundleNoteStore, validateNoteLinks } from "@core/content/background-notes"
import type { BackgroundNote } from "@core/content/model"
import { describe, expect, it } from "vite-plus/test"

function makeNote(id: string, overrides: Partial<BackgroundNote> = {}): BackgroundNote {
    return {
        id,
        title: id,
        description: `${id} description that is long enough`,
        visibility: "about",
        order: 0,
        tags: [],
        links: [],
        body: `${id} body`,
        html: `<p>${id} body</p>`,
        ...overrides,
    }
}

describe("background note links", () => {
    it("passes valid links", () => {
        const notes = [makeNote("a", { links: ["b"] }), makeNote("b")]
        expect(validateNoteLinks(notes)).toEqual([])
    })

    it("flags a link to an unknown note", () => {
        const notes = [makeNote("a", { links: ["missing"] })]
        expect(validateNoteLinks(notes)).toEqual(["note a links to unknown note missing"])
    })

    it("flags a self link", () => {
        const notes = [makeNote("a", { links: ["a"] })]
        expect(validateNoteLinks(notes)).toEqual(["note a links to itself"])
    })
})

describe("the note store", () => {
    it("returns about notes sorted by order then id", () => {
        const store = createBundleNoteStore([
            makeNote("b", { visibility: "about", order: 1 }),
            makeNote("a", { visibility: "about", order: 1 }),
            makeNote("c", { visibility: "about", order: 0 }),
        ])
        expect(store.aboutNotes().map((note) => note.id)).toEqual(["c", "a", "b"])
    })

    it("returns ama notes separately from about notes", () => {
        const store = createBundleNoteStore([
            makeNote("a", { visibility: "about" }),
            makeNote("b", { visibility: "ama" }),
        ])
        expect(store.aboutNotes().map((note) => note.id)).toEqual(["a"])
        expect(store.askNotes().map((note) => note.id)).toEqual(["b"])
    })
})
