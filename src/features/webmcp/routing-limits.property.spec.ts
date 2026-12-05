import { logIdFromPath, parseSearchInput } from "@features/webmcp/tools"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

const slug = fc
    .array(fc.stringMatching(/^[a-z0-9]{1,6}$/), { minLength: 1, maxLength: 3 })
    .map((parts) => parts.join("-"))

describe("log routing", () => {
    it("round-trips any slug through its canonical path", () => {
        fc.assert(
            fc.property(slug, (id) => {
                expect(logIdFromPath(`/logs/${id}`)).toBe(id)
                expect(logIdFromPath(`/logs/${id}/`)).toBe(id)
            }),
            { seed: 95, numRuns: 300 },
        )
    })

    it("rejects non-log paths instead of guessing an id", () => {
        fc.assert(
            fc.property(slug, (id) => {
                expect(logIdFromPath(`/projects/${id}`)).toBeUndefined()
                expect(logIdFromPath(`/logs/${id}/extra`)).toBeUndefined()
            }),
            { seed: 96, numRuns: 300 },
        )
    })
})

describe("search limits", () => {
    it("clamps any numeric limit into the documented range", () => {
        fc.assert(
            fc.property(fc.double({ noNaN: true, noDefaultInfinity: true }), (limit) => {
                const parsed = parseSearchInput({ limit })
                expect(parsed.limit).toBeGreaterThanOrEqual(1)
                expect(parsed.limit).toBeLessThanOrEqual(50)
                expect(Number.isInteger(parsed.limit)).toBe(true)
            }),
            { seed: 97, numRuns: 300 },
        )
    })
})
