import { initialActiveHeadingId } from "@core/content/toc"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

const slug = fc.stringMatching(/^[a-z0-9-]{1,12}$/)

describe("table of contents selection", () => {
    it("prefers a known hash and falls back to the first entry", () => {
        fc.assert(
            fc.property(fc.array(slug, { minLength: 1, maxLength: 8 }), fc.nat(), (ids, pick) => {
                const unique = [...new Set(ids)]
                fc.pre(unique.length > 0)
                const first = unique[0] ?? ""
                const known = unique[pick % unique.length] ?? first
                expect(initialActiveHeadingId(known, unique)).toBe(known)
                expect(initialActiveHeadingId("", unique)).toBe(first)
            }),
            { seed: 675, numRuns: 200 },
        )
    })

    it("ignores unknown hashes instead of leaving no selection", () => {
        fc.assert(
            fc.property(fc.array(slug, { minLength: 1, maxLength: 8 }), fc.string({ minLength: 1 }), (ids, hash) => {
                fc.pre(!ids.includes(hash))
                const unique = [...new Set(ids)]
                expect(initialActiveHeadingId(hash, unique)).toBe(unique[0])
            }),
            { seed: 676, numRuns: 200 },
        )
    })
})
