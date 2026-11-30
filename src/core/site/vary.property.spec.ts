import { addOriginToVary, mergeVary } from "@core/site/vary"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

const token = fc.stringMatching(/^[a-zA-Z][a-zA-Z0-9-]{0,10}$/)

describe("vary merging", () => {
    it("emits Origin exactly once regardless of casing or repetition", () => {
        fc.assert(
            fc.property(fc.array(token, { maxLength: 5 }), (tokens) => {
                const existing = [...tokens, "Origin", "origin", "ORIGIN"].join(", ")
                const merged = addOriginToVary(existing)
                expect(merged.split(",").filter((part) => part.trim().toLowerCase() === "origin")).toHaveLength(1)
                expect(merged).toContain("Origin")
            }),
            { seed: 224, numRuns: 200 },
        )
    })

    it("preserves upstream tokens while staying idempotent", () => {
        fc.assert(
            fc.property(fc.array(token, { maxLength: 5 }), (tokens) => {
                const existing = tokens.join(", ")
                const once = addOriginToVary(existing)
                expect(addOriginToVary(once)).toBe(once)
                for (const part of tokens.map((entry) => entry.toLowerCase())) {
                    expect(once.toLowerCase()).toContain(part)
                }
            }),
            { seed: 225, numRuns: 200 },
        )
    })

    it("merges new tokens without duplicating case-insensitively", () => {
        expect(mergeVary("Accept-Encoding", "Accept")).toBe("Accept-Encoding, Accept")
        expect(mergeVary("accept-encoding, accept", "Accept")).toBe("accept-encoding, accept")
        expect(mergeVary(null, "Accept")).toBe("Accept")
        expect(mergeVary("Origin, origin", "Origin")).toBe("Origin")
    })
})
