import { stripHtml } from "@core/search/pagefind"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

describe("excerpt entity decoding", () => {
    it("decodes an encoded entity once instead of double decoding it", () => {
        fc.assert(
            fc.property(
                fc.constantFrom("&lt;", "&gt;", "&quot;", "&#39;", "&apos;", "&nbsp;", "&#65;"),
                fc.stringMatching(/^[a-z ]{0,12}$/),
                fc.stringMatching(/^[a-z ]{0,12}$/),
                (entity, prefix, suffix) => {
                    const input = `${prefix}&amp;${entity.slice(1)}${suffix}`
                    expect(stripHtml(input)).toBe(`${prefix}${entity}${suffix}`)
                },
            ),
            { seed: 3959375, numRuns: 200 },
        )
    })

    it("leaves no raw ampersand entity in the decoded excerpt", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 40 }), (input) => {
                fc.pre(!input.includes("&amp;amp;"))
                expect(stripHtml(input)).not.toContain("&amp;")
            }),
            { seed: 1617, numRuns: 200 },
        )
    })
})
