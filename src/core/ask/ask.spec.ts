import { askSourceExclusions, rankSources, runAsk, type AskDependencies } from "@core/ask/ask"
import { AskUnsupported, AskUpstream } from "@core/ask/errors"
import { toAskSource } from "@core/ask/tape"
import type { TapePrint } from "@core/ask/tape"
import { Result } from "better-result"
import { describe, expect, it } from "vite-plus/test"

function makeTapePrint(path: string): TapePrint {
    return { kind: "page", path, title: path, description: `${path} description`, content: `${path} content` }
}

function hit(tapePrints: TapePrint[], probability = 0.95) {
    return { answerability: 0.95, pageRelevance: tapePrints.map((print) => ({ page: print, probability })) }
}

describe("source ranking", () => {
    it("keeps prints above the relevance floor, sorted best first", () => {
        const [cv, logs, about] = [makeTapePrint("/career"), makeTapePrint("/logs"), makeTapePrint("/about")]
        const judgment = {
            answerability: 0.95,
            pageRelevance: [
                { page: cv, probability: 0.9 },
                { page: logs, probability: 0.99 },
                { page: about, probability: 0.5 },
            ],
        }
        const selection = rankSources(judgment, true)
        expect(selection).toEqual({ kind: "supported", sources: [logs, cv] })
    })

    it("excludes configured paths", () => {
        const judgment = {
            answerability: 0.95,
            pageRelevance: [{ page: makeTapePrint("/"), probability: 0.99 }],
        }
        expect(askSourceExclusions).toContain("/")
        expect(rankSources(judgment, true)).toEqual({ kind: "unsupported" })
    })

    it("withholds summary when answerability is at the floor", () => {
        const judgment = {
            answerability: 0.85,
            pageRelevance: [{ page: makeTapePrint("/career"), probability: 0.95 }],
        }
        expect(rankSources(judgment, true)).toEqual({ kind: "unsupported" })
        expect(rankSources(judgment, false).kind).toBe("supported")
    })

    it("unsupported when nothing clears the floor", () => {
        const judgment = {
            answerability: 0.95,
            pageRelevance: [{ page: makeTapePrint("/career"), probability: 0.84 }],
        }
        expect(rankSources(judgment, false)).toEqual({ kind: "unsupported" })
    })

    it("never excludes a note source", () => {
        const note: TapePrint = {
            kind: "note",
            id: "risk",
            title: "Risk habits",
            description: "Risk notes.",
            content: "Risk body.",
        }
        const judgment = { answerability: 0.95, pageRelevance: [{ page: note, probability: 0.99 }] }
        expect(rankSources(judgment, false)).toEqual({ kind: "supported", sources: [note] })
    })
})

describe("asking a question", () => {
    it("returns sources without summary when summarize is false", async () => {
        const tapePrints = [makeTapePrint("/career")]
        let answerCalled = false
        const dependencies: AskDependencies = {
            judge: async () => Result.ok({ ...hit(tapePrints), answerability: 0.4 }),
            answer: async () => {
                answerCalled = true

                return Result.err(new AskUpstream({ message: "must not synthesize without summarize", cause: null }))
            },
        }
        const result = await runAsk(dependencies)("experience?", false, tapePrints, new AbortController().signal)
        expect(result.match({ ok: (answer) => answer, err: () => null })).toEqual({
            sources: tapePrints.map(toAskSource),
        })
        expect(answerCalled).toBe(false)
    })

    it("returns sources plus summary when supported", async () => {
        const tapePrints = [makeTapePrint("/career")]
        const dependencies: AskDependencies = {
            judge: async () => Result.ok(hit(tapePrints)),
            answer: async () => Result.ok("Kevin is a full-stack developer."),
        }
        const result = await runAsk(dependencies)("experience?", true, tapePrints, new AbortController().signal)
        expect(result.match({ ok: (answer) => answer, err: () => null })).toEqual({
            sources: tapePrints.map(toAskSource),
            summary: "Kevin is a full-stack developer.",
        })
    })

    it("carries kind on sources and keeps body text out of them", async () => {
        const note: TapePrint = {
            kind: "note",
            id: "risk",
            title: "Risk habits",
            description: "Risk notes.",
            content: "Risk body.",
        }
        const dependencies: AskDependencies = {
            judge: async () => Result.ok(hit([note])),
            answer: async () => Result.ok("unreachable"),
        }
        const result = await runAsk(dependencies)("habits?", false, [note], new AbortController().signal)
        const answer = result.match({ ok: (value) => value, err: () => null })
        expect(answer).toEqual({ sources: [{ kind: "note", title: "Risk habits" }] })
        expect(JSON.stringify(answer)).not.toContain("Risk body.")
    })

    it("leaves a note source without a path", async () => {
        const note: TapePrint = {
            kind: "note",
            id: "risk",
            title: "Risk habits",
            description: "Risk notes.",
            content: "Risk body.",
        }
        const dependencies: AskDependencies = {
            judge: async () => Result.ok(hit([note])),
            answer: async () => Result.ok("unreachable"),
        }
        const result = await runAsk(dependencies)("habits?", false, [note], new AbortController().signal)
        const answer = result.match({ ok: (value) => value, err: () => null })
        expect(answer?.sources[0]).not.toHaveProperty("path")
    })

    it("returns AskUnsupported when nothing clears the floor", async () => {
        const dependencies: AskDependencies = {
            judge: async () => Result.ok({ answerability: 0.1, pageRelevance: [] }),
            answer: async () => Result.ok("unreachable"),
        }
        const result = await runAsk(dependencies)(
            "lottery numbers?",
            true,
            [makeTapePrint("/career")],
            new AbortController().signal,
        )
        expect(result.match({ ok: () => false, err: (error) => error instanceof AskUnsupported })).toBe(true)
    })

    it("returns the judge error without wrapping", async () => {
        const cause = new AskUpstream({ message: "Decision gate failed", cause: new Error("socket hangup") })
        const dependencies: AskDependencies = {
            judge: async () => Result.err(cause),
            answer: async () => Result.ok("unreachable"),
        }
        const result = await runAsk(dependencies)(
            "experience?",
            true,
            [makeTapePrint("/career")],
            new AbortController().signal,
        )
        expect(result.match({ ok: () => null, err: (error) => error })).toBe(cause)
    })

    it("returns the answer error without wrapping", async () => {
        const tapePrints = [makeTapePrint("/career")]
        const cause = new AskUpstream({ message: "Answer synthesis failed", cause: new Error("overloaded") })
        const dependencies: AskDependencies = {
            judge: async () => Result.ok(hit(tapePrints)),
            answer: async () => Result.err(cause),
        }
        const result = await runAsk(dependencies)("experience?", true, tapePrints, new AbortController().signal)
        expect(result.match({ ok: () => null, err: (error) => error })).toBe(cause)
    })
})
