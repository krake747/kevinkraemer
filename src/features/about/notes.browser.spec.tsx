import { AboutNotes } from "@features/about/notes"
import { renderToContainer } from "@testing/render"
import { describe, expect, it, vi } from "vite-plus/test"

type Note = { id: string; title: string; body: string; html: string }

let aboutNotes: Note[] = []

vi.mock("@core/content/site-content", () => ({
    noteStore: {
        aboutNotes: () => aboutNotes,
        askNotes: () => [],
    },
}))

function mounted(): HTMLElement {
    return renderToContainer(() => <AboutNotes />)
}

describe("the about notes", () => {
    it("renders a heading and body per note", () => {
        aboutNotes = [
            { id: "risk", title: "Risk habits", body: "Risk body.", html: "<p>Risk body.</p>" },
            { id: "taste", title: "Taste notes", body: "Taste body.", html: "<p>Taste body.</p>" },
        ]
        const root = mounted()
        expect(root.textContent).toContain("Risk habits")
        expect(root.textContent).toContain("Risk body.")
        expect(root.textContent).toContain("Taste notes")
        expect(root.querySelector("#about-note-risk-heading")?.textContent).toContain("Risk habits")
    })

    it("renders nothing for an empty store", () => {
        aboutNotes = []
        expect(mounted().textContent).toBe("")
    })
})
