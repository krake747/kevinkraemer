import { toSearchHit } from "@core/search/pagefind"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

const segment = fc.stringMatching(/^[a-z0-9-]{1,12}$/)

describe("search hrefs", () => {
    it("collapses pagefind file and slash variants to one canonical path", () => {
        fc.assert(
            fc.property(fc.array(segment, { minLength: 1, maxLength: 3 }), (parts) => {
                const base = `/${parts.join("/")}`
                const variants = [`${base}.html`, `${base}/`, base]
                const hrefs = variants.map((url) => toSearchHit({ url, excerpt: "", meta: { title: "T" } }).href)
                expect(new Set(hrefs).size).toBe(1)
                expect(hrefs[0]).toBe(base)
            }),
            { seed: 3959375, numRuns: 200 },
        )
    })

    it("keeps canonical hrefs free of file extensions and trailing slashes", () => {
        fc.assert(
            fc.property(fc.array(segment, { minLength: 1, maxLength: 4 }), (parts) => {
                const url = `/${parts.join("/")}.html`
                const href = toSearchHit({ url, excerpt: "", meta: { title: "T" } }).href
                expect(href.endsWith(".html")).toBe(false)
                expect(href.endsWith("/") && href !== "/").toBe(false)
            }),
            { seed: 1617, numRuns: 200 },
        )
    })
})
