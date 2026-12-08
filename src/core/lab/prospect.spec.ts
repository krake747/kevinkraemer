import { PROSPECT_MEDIANS, prospectCertaintyEquivalent, prospectValue } from "@core/lab/prospect"
import { describe, expect, it } from "vite-plus/test"

describe("the prospect value curve", () => {
    it("passes through the reference point", () => {
        expect(prospectValue(0, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)).toEqual({
            ok: true,
            value: 0,
        })
    })

    it.each([
        [100, 57.54],
        [200, 105.9],
    ] as const)("values a gain of %i near %i", (input, expected) => {
        const result = prospectValue(input, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
        if (!result.ok) {
            throw new Error("expected a value")
        }
        expect(result.value).toBeCloseTo(expected, 1)
    })

    it("weighs a loss of 100 more than twice the matching gain", () => {
        const loss = prospectValue(-100, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
        const gain = prospectValue(100, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
        if (!loss.ok || !gain.ok) {
            throw new Error("expected values")
        }
        expect(-loss.value / gain.value).toBeCloseTo(PROSPECT_MEDIANS.lambda, 1)
    })

    it("rejects a negative lambda and non-finite input", () => {
        expect(prospectValue(100, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, -1)).toEqual({
            ok: false,
            error: { kind: "OutOfRangeParameter" },
        })
        expect(
            prospectValue(Number.NaN, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda),
        ).toEqual({ ok: false, error: { kind: "NonFiniteInput" } })
    })
})

describe("the certainty equivalent", () => {
    it("inverts a gain", () => {
        const valued = prospectValue(100, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
        if (!valued.ok) {
            throw new Error("expected a value")
        }
        const back = prospectCertaintyEquivalent(
            valued.value,
            PROSPECT_MEDIANS.alpha,
            PROSPECT_MEDIANS.beta,
            PROSPECT_MEDIANS.lambda,
        )
        if (!back.ok) {
            throw new Error("expected an equivalent")
        }
        expect(back.value).toBeCloseTo(100, 6)
    })

    it("reads a loss of 100 back as a larger gain", () => {
        const loss = prospectValue(-100, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
        if (!loss.ok) {
            throw new Error("expected a value")
        }
        const back = prospectCertaintyEquivalent(
            -loss.value,
            PROSPECT_MEDIANS.alpha,
            PROSPECT_MEDIANS.beta,
            PROSPECT_MEDIANS.lambda,
        )
        if (!back.ok) {
            throw new Error("expected an equivalent")
        }
        expect(back.value).toBeGreaterThan(200)
    })
})
