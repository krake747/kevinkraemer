import { BROAD_BUNDLE, NARROW_BUNDLE, bundleGap, combineBundle, sameBundle } from "@core/lab/framing"
import { describe, expect, it } from "vite-plus/test"

describe("the combined bundles", () => {
    it("adds the modal pair to bundle E", () => {
        expect(combineBundle("sure", "gamble")).toEqual({ win: 2400, lose: -7600 })
        expect(NARROW_BUNDLE).toEqual({ win: 2400, lose: -7600 })
    })

    it("adds the rejected pair to bundle F", () => {
        expect(combineBundle("gamble", "sure")).toEqual({ win: 2500, lose: -7500 })
        expect(BROAD_BUNDLE).toEqual({ win: 2500, lose: -7500 })
    })

    it("pays the broad bundle one hundred more in both states", () => {
        expect(bundleGap(NARROW_BUNDLE, BROAD_BUNDLE)).toEqual({ win: 100, lose: 100 })
    })

    it.each([
        ["sure", "sure", -5100],
        ["gamble", "gamble", 10000],
    ] as const)("adds two %s picks without a second state", (first, second, single) => {
        expect(combineBundle(first, second)).toEqual({ win: single, lose: single === 10000 ? -10000 : single })
    })

    it("matches bundles by value", () => {
        expect(sameBundle(combineBundle("sure", "gamble"), NARROW_BUNDLE)).toBe(true)
        expect(sameBundle(combineBundle("gamble", "sure"), NARROW_BUNDLE)).toBe(false)
    })
})
