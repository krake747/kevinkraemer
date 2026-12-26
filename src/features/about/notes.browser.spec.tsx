import type { BackgroundNote } from "@core/content/model"
import { noteStore } from "@core/content/site-content"
import { AboutNotes } from "@features/about/notes"
import { renderToContainer } from "@testing/render"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"

afterEach(() => {
    vi.restoreAllMocks()
})

function mounted(): HTMLElement {
    return renderToContainer(() => <AboutNotes />)
}

describe("the about notes", () => {
    it("renders a heading and body per note", () => {
        const notes: BackgroundNote[] = [
            {
                id: "risk",
                title: "Risk habits",
                description: "Risk habits description",
                visibility: "about",
                order: 0,
                tags: [],
                links: [],
                body: "Risk body.",
                html: "<p>Risk body.</p>",
            },
            {
                id: "taste",
                title: "Taste notes",
                description: "Taste notes description",
                visibility: "about",
                order: 1,
                tags: [],
                links: [],
                body: "Taste body.",
                html: "<p>Taste body.</p>",
            },
        ]
        vi.spyOn(noteStore, "aboutNotes").mockReturnValue(notes)
        const root = mounted()
        expect(root.textContent).toContain("Risk habits")
        expect(root.textContent).toContain("Risk body.")
        expect(root.textContent).toContain("Taste notes")
        expect(root.querySelector("#about-note-risk-heading")?.textContent).toContain("Risk habits")
    })

    it("renders nothing for an empty store", () => {
        vi.spyOn(noteStore, "aboutNotes").mockReturnValue([])
        expect(mounted().textContent).toBe("")
    })
})
