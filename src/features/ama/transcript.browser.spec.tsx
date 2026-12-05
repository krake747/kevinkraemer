import { AmaTranscript, type AmaEntry } from "@features/ama/transcript"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

const ready: AmaEntry = {
    id: 1,
    question: "What stack powers this site?",
    status: "ready",
    answer: {
        sources: [{ kind: "page" as const, path: "/about", title: "About", description: "The story so far." }],
        summary: "Kevin automates the boring parts first.",
    },
}

function mounted(
    entries: AmaEntry[],
    onRetry: (id: number) => void = () => {},
    onDismiss: (id: number) => void = () => {},
): HTMLElement {
    return renderToContainer(() => <AmaTranscript entries={entries} onRetry={onRetry} onDismiss={onDismiss} />)
}

describe("the ama transcript", () => {
    it("invites a first question when empty", () => {
        expect(mounted([]).textContent).toContain("Answers come only from published pages and list sources")
    })

    it("shows the answer with its source", () => {
        const text = mounted([ready]).textContent
        expect(text).toContain("Kevin automates the boring parts first.")
        expect(text).toContain("About")
    })

    it("names the failed question with the reason", () => {
        const failed: AmaEntry = { id: 2, question: "zzz", status: "failed", detail: "No published page answers this." }
        expect(mounted([failed]).textContent).toContain("No published page answers this.")
    })

    it("offers retry on a ready answer", () => {
        expect(mounted([ready]).textContent).toContain("retry")
    })

    it("copies a ready answer", () => {
        expect(mounted([ready]).textContent).toContain("copy")
    })

    it("offers no copy on a failed answer", () => {
        const failed: AmaEntry = { id: 2, question: "zzz", status: "failed", detail: "No published page answers this." }
        expect(mounted([failed]).textContent).not.toContain("copy")
    })

    it("holds retry while asking", () => {
        const loading: AmaEntry = { id: 2, question: "What tools do you use?", status: "loading" }
        const root = mounted([ready, loading])
        const retry = [...root.querySelectorAll("button")].find((button) => button.textContent === "retry")
        expect(retry).toBeUndefined()
    })

    it("reserves the dismiss slot while loading", () => {
        const loading: AmaEntry = { id: 2, question: "What tools do you use?", status: "loading" }
        const root = mounted([loading])
        const dismiss = [...root.querySelectorAll("button")].find(
            (button) => button.getAttribute("aria-label") === "Dismiss answer",
        )
        expect(dismiss?.parentElement?.classList.contains("invisible")).toBe(true)
    })

    it("dismisses the chosen entry", () => {
        const seen: number[] = []
        const root = mounted(
            [ready],
            () => {},
            (id) => {
                seen.push(id)
            },
        )
        const dismiss = [...root.querySelectorAll("button")].find(
            (button) => button.getAttribute("aria-label") === "Dismiss answer",
        )
        dismiss?.click()
        expect(seen).toEqual([1])
    })

    it("retries only the chosen entry", () => {
        const seen: number[] = []
        const root = mounted([ready], (id) => {
            seen.push(id)
        })
        const retry = [...root.querySelectorAll("button")].find((button) => button.textContent === "retry")
        retry?.click()
        expect(seen).toEqual([1])
    })
})

describe("the note source label", () => {
    it("renders a page source as a link", () => {
        const root = mounted([
            {
                id: 1,
                question: "What shapes your taste?",
                status: "ready",
                answer: {
                    sources: [{ kind: "page", path: "/about", title: "About", description: "The story so far." }],
                    summary: "Taste notes.",
                },
            },
        ])
        const link = root.querySelector('a[href="/about"]')
        expect(link?.textContent).toContain("About")
        expect(root.textContent).not.toContain("from my notes")
    })

    it("renders a note source as plain text with no link", () => {
        const root = mounted([
            {
                id: 1,
                question: "What shapes your taste?",
                status: "ready",
                answer: { sources: [{ kind: "note", title: "Risk habits" }], summary: "Taste notes." },
            },
        ])
        expect(root.textContent).toContain("from my notes")
        expect(root.querySelector("a")).toBeNull()
    })

    it("renders both a link and the note label together", () => {
        const root = mounted([
            {
                id: 1,
                question: "What shapes your taste?",
                status: "ready",
                answer: {
                    sources: [
                        { kind: "page", path: "/about", title: "About", description: "The story so far." },
                        { kind: "note", title: "Risk habits" },
                    ],
                    summary: "Taste notes.",
                },
            },
        ])
        expect(root.querySelector('a[href="/about"]')?.textContent).toContain("About")
        expect(root.textContent).toContain("from my notes")
    })

    it("renders no label when no note source exists", () => {
        expect(mounted([ready]).textContent).not.toContain("from my notes")
    })
})
