import type { AskDependencies } from "@core/ask/ask"
import { createAsk } from "@core/ask/create-ask"
import type { NoteStore } from "@core/ask/note-store"
import { TAPE_VERSION, type PagePrint, type TapePrint } from "@core/ask/tape"
import { createD1NoteStore } from "@features/ask/ama-notes"
import { createMcpAskTool } from "@features/mcp/ask-tool"
import { Result } from "better-result"
import { describe, expect, it, vi } from "vite-plus/test"

const career: PagePrint = {
    kind: "page",
    path: "/career",
    title: "Career",
    description: "Career facts",
    content: "Career content.",
}

const noteRows = [
    { id: "cycling", title: "Secret cycling title", description: "Cycling notes.", body: "Hidden cycling body." },
    { id: "books", title: "Secret books title", description: "Book notes.", body: "Hidden books body." },
]

const keys = { TYPESAFE_API_KEY: "typesafe", OPENAI_API_KEY: "openai" }

function fakeDb(rows: unknown[] | Error) {
    return {
        prepare: () => ({
            all: async () => {
                if (rows instanceof Error) {
                    throw rows
                }

                return { results: rows }
            },
        }),
    }
}

function askWith(notes: NoteStore, seen: TapePrint[][]) {
    const dependencies: AskDependencies = {
        judge: async (_question, tapePrints) => {
            seen.push(tapePrints)

            return Result.ok({
                answerability: 0.95,
                pageRelevance: tapePrints.map((page) => ({ page, probability: 0.99 })),
            })
        },
        answer: async () => Result.ok("An answer."),
    }

    return createAsk({
        tape: Result.ok({ version: TAPE_VERSION, sourceHash: "spec", prints: [career] }),
        notes,
        environment: keys,
        makeDependencies: () => dependencies,
    })
}

describe("hidden notes from D1", () => {
    it("loads note rows into background notes", async () => {
        const notes = await createD1NoteStore(fakeDb(noteRows)).askNotes()
        expect(notes).toEqual(noteRows)
    })

    it("returns no notes when the D1 binding is missing", async () => {
        expect(await createD1NoteStore(undefined).askNotes()).toEqual([])
    })

    it("returns no notes when the D1 query fails", async () => {
        const logged = vi.spyOn(console, "error").mockImplementation(() => {})
        expect(await createD1NoteStore(fakeDb(new Error("no such table: ama_notes"))).askNotes()).toEqual([])
        expect(logged).toHaveBeenCalled()
        logged.mockRestore()
    })

    it("returns no notes when a row has the wrong shape", async () => {
        const logged = vi.spyOn(console, "error").mockImplementation(() => {})
        expect(await createD1NoteStore(fakeDb([{ id: "x" }])).askNotes()).toEqual([])
        logged.mockRestore()
    })
})

describe("asking with hidden notes", () => {
    it("adds notes loaded at request time to the judged prints", async () => {
        const seen: TapePrint[][] = []
        const ask = askWith(createD1NoteStore(fakeDb(noteRows)), seen)
        await ask({ question: "cycling?", summarize: false }, new AbortController().signal)
        expect(seen[0]?.map((print) => (print.kind === "note" ? `note:${print.id}` : print.path))).toEqual([
            "/career",
            "note:cycling",
            "note:books",
        ])
    })

    it("strips hidden note titles and bodies from the /ask answer", async () => {
        const ask = askWith(createD1NoteStore(fakeDb(noteRows)), [])
        const result = await ask({ question: "cycling?" }, new AbortController().signal)
        const answer = result.match({ ok: (value) => value, err: () => null })
        expect(answer?.sources).toEqual([
            { kind: "page", path: "/career", title: "Career", description: "Career facts" },
            { kind: "note" },
        ])
        const json = JSON.stringify(answer)
        for (const secret of [
            "Secret cycling title",
            "Secret books title",
            "Hidden cycling body",
            "Hidden books body",
        ]) {
            expect(json).not.toContain(secret)
        }
    })

    it("strips hidden note titles from the MCP ask tool answer", async () => {
        const tool = createMcpAskTool(askWith(createD1NoteStore(fakeDb(noteRows)), []))
        const result = await tool({ question: "cycling?" }, new AbortController().signal)
        const text = result.content[0]?.text ?? ""
        expect(JSON.parse(text).sources).toContainEqual({ kind: "note" })
        expect(text).not.toContain("Secret")
        expect(text).not.toContain("Hidden")
    })

    it("answers from public prints when the note store fails", async () => {
        const logged = vi.spyOn(console, "error").mockImplementation(() => {})
        const failing: NoteStore = {
            askNotes: () => Promise.reject(new Error("D1 unavailable")),
        }
        const ask = askWith(failing, [])
        const result = await ask({ question: "career?", summarize: false }, new AbortController().signal)
        expect(result.match({ ok: (value) => value, err: () => null })).toEqual({
            sources: [{ kind: "page", path: "/career", title: "Career", description: "Career facts" }],
        })
        expect(logged).toHaveBeenCalled()
        logged.mockRestore()
    })
})
