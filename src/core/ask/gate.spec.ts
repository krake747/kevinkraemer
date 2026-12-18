import { createAsk } from "@core/ask/create-ask"
import { AskMalformedResponse } from "@core/ask/errors"
import { buildGateState, createJudge, parseJudgment } from "@core/ask/gate"
import { emptyNoteStore } from "@core/ask/note-store"
import { TAPE_VERSION, type TapePrint } from "@core/ask/tape"
import { Result } from "better-result"
import * as v from "valibot"
import { describe, expect, it, vi } from "vite-plus/test"

const tapePrints: TapePrint[] = [
    { kind: "page", path: "/career", title: "Career", description: "Career facts", content: "Career facts content" },
    { kind: "page", path: "/logs", title: "Logs", description: "Writing index", content: "Writing index content" },
]

function answers(answerability: number, ...probabilities: number[]) {
    return {
        model: "test",
        usage: { input_tokens: 1, output_tokens: 1 },
        answers: Object.fromEntries([
            ["answerable", { type: "noul", noul: answerability }],
            ...probabilities.map((probability, index) => [`page_${index}`, { type: "noul", noul: probability }]),
        ]),
    }
}

describe("relevance judgments", () => {
    it("ranks pages by relevance", () => {
        const result = parseJudgment(answers(0.95, 0.9, 0.99), tapePrints)
        expect(result.match({ ok: (judgment) => judgment, err: () => null })).toEqual({
            answerability: 0.95,
            pageRelevance: [
                { page: tapePrints[0], probability: 0.9 },
                { page: tapePrints[1], probability: 0.99 },
            ],
        })
    })

    it("reports a missing answers envelope", () => {
        const result = parseJudgment({ model: "test" }, tapePrints)
        expect(result.match({ ok: () => false, err: (error) => AskMalformedResponse.is(error) })).toBe(true)
    })

    it("reports a missing answerability answer", () => {
        const result = parseJudgment({ answers: { page_0: { type: "noul", noul: 0.9 } } }, tapePrints)
        expect(result.match({ ok: () => false, err: (error) => AskMalformedResponse.is(error) })).toBe(true)
    })

    it("reports the page missing its relevance answer", () => {
        const result = parseJudgment(answers(0.95, 0.9), tapePrints)
        expect(
            result.match({
                ok: () => null,
                err: (error) => (error instanceof AskMalformedResponse ? error.page : null),
            }),
        ).toBe("/logs")
    })
})

describe("the gate prompt", () => {
    it("sends page content so relevance is judged on more than titles", () => {
        const state = buildGateState("Where can I reach Kevin?", tapePrints)
        expect(state.passer_by_question).toBe("Where can I reach Kevin?")
        expect(state.pages.map((page) => page.url)).toEqual(["/career", "/logs"])
        expect(state.pages[0]?.content).toBe("Career facts content")
    })

    it("caps content so one long page cannot crowd out the rest", () => {
        const longPrints = [
            { kind: "page" as const, path: "/logs", title: "Logs", description: "Writing", content: "x".repeat(9000) },
        ]
        const [page] = buildGateState("anything", longPrints).pages
        expect(page?.content.length).toBe(6000)
    })
})

function readFetchInit(init: unknown): { headers: Headers; body: unknown } {
    const parsed = v.safeParse(v.object({ body: v.optional(v.unknown()), headers: v.optional(v.unknown()) }), init)
    if (!parsed.success) {
        return { headers: new Headers(), body: undefined }
    }
    const rawHeaders = parsed.output.headers
    if (rawHeaders instanceof Headers) {
        return { headers: rawHeaders, body: parsed.output.body }
    }
    const guarded = v.safeParse(v.record(v.string(), v.string()), rawHeaders)
    if (guarded.success) {
        return { headers: new Headers(guarded.output), body: parsed.output.body }
    }

    return { headers: new Headers(), body: parsed.output.body }
}

describe("the judge transport", () => {
    const bigPrint: TapePrint = {
        kind: "page",
        path: "/logs",
        title: "Logs",
        description: "Writing",
        content: "x".repeat(4000),
    }

    async function runJudgeThroughStub(judge: ReturnType<typeof createJudge>) {
        const seen: { headers: Headers; body: unknown }[] = []
        vi.stubGlobal("fetch", async (_url: unknown, init: unknown) => {
            seen.push(readFetchInit(init))

            return Response.json({
                answers: {
                    answerable: { type: "noul", noul: 0.95 },
                    page_0: { type: "noul", noul: 0.9 },
                },
            })
        })
        try {
            const result = await judge("Where can I reach Kevin?", [bigPrint], AbortSignal.timeout(5000))

            return { seen, answerability: result.match({ ok: (judgment) => judgment.answerability, err: () => null }) }
        } finally {
            vi.unstubAllGlobals()
        }
    }

    it("compresses large bodies on the direct path", async () => {
        const { seen, answerability } = await runJudgeThroughStub(createJudge("ts"))

        expect(answerability).toBe(0.95)
        expect(seen[0]?.headers.get("content-encoding")).toBe("zstd")
    })

    it("sends plain JSON when compression is off", async () => {
        const { seen, answerability } = await runJudgeThroughStub(
            createJudge("ts", { baseURL: "https://gateway.example.com/typesafe", compression: false }),
        )

        expect(answerability).toBe(0.95)
        expect(seen[0]?.headers.get("content-encoding")).toBeNull()
        expect(() => JSON.parse(String(seen[0]?.body))).not.toThrow()
    })

    it("sends plain JSON through the gateway without per call flags", async () => {
        const seen: { headers: Headers; body: unknown }[] = []
        vi.stubGlobal("fetch", async (_url: unknown, init: unknown) => {
            const { body, headers } = readFetchInit(init)
            seen.push({ headers, body })
            const parsed = v.safeParse(
                v.object({ state: v.object({ pages: v.array(v.unknown()) }) }),
                JSON.parse(String(body)),
            )
            const pageCount = parsed.success ? parsed.output.state.pages.length : 0

            return Response.json({
                answers: Object.fromEntries([
                    ["answerable", { type: "noul", noul: 0.95 }],
                    ...Array.from({ length: pageCount }, (_, index) => [`page_${index}`, { type: "noul", noul: 0.9 }]),
                ]),
            })
        })
        try {
            const ask = createAsk({
                tape: Result.ok({
                    version: TAPE_VERSION,
                    sourceHash: "spec",
                    prints: [bigPrint, { ...bigPrint, path: "/career" }],
                }),
                notes: emptyNoteStore,
                environment: {
                    TYPESAFE_API_KEY: "ts",
                    OPENAI_API_KEY: "oa",
                    TYPESAFE_BASE_URL: "https://gateway.example.com/typesafe",
                },
            })
            const result = await ask(
                { question: "Where can I reach Kevin?", summarize: false },
                AbortSignal.timeout(5000),
            )
            expect(result.match({ ok: (answer) => answer.sources.length, err: () => 0 })).toBe(2)
        } finally {
            vi.unstubAllGlobals()
        }

        expect(seen[0]?.headers.get("content-encoding")).toBeNull()
    })
})
