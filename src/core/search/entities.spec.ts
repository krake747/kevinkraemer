import { decodeHtmlEntities } from "@core/search/entities"
import { describe, expect, it } from "vite-plus/test"

describe("entity decoding", () => {
    it.each([
        ["&lt;tag&gt;", "<tag>"],
        ["&#65;", "A"],
        ["&#x27;", "'"],
        ["&amp;lt;", "&lt;"],
    ] as const)("decodes %s → %s", (input, expected) => {
        expect(decodeHtmlEntities(input)).toBe(expected)
    })
})
