import {
    PRICE_PATH_CLOSE_PERIOD_1,
    PRICE_PATH_CLOSE_PERIOD_2,
    PRICE_PATH_LEGS,
    appendLegs,
    downsampleValues,
    generateLeg,
    summarizePricePath,
    type PricePathLeg,
} from "@core/lab/price-path"
import { describe, expect, it } from "vite-plus/test"

const udpPeriod1 = () => appendLegs(generateLeg(PRICE_PATH_LEGS.udpClimb), generateLeg(PRICE_PATH_LEGS.udpFall))
const dupPeriod1 = () => appendLegs(generateLeg(PRICE_PATH_LEGS.dupDip), generateLeg(PRICE_PATH_LEGS.dupClimb))

describe("the price path legs", () => {
    it("locks each leg to its endpoints", () => {
        expect(generateLeg(PRICE_PATH_LEGS.udpClimb)[0]).toBeCloseTo(61, 10)
        expect(generateLeg(PRICE_PATH_LEGS.udpClimb).at(-1)).toBeCloseTo(79.31, 10)
        expect(generateLeg(PRICE_PATH_LEGS.dupDip).at(-1)).toBeCloseTo(42.7, 10)
        expect(generateLeg(PRICE_PATH_LEGS.period2Climb).at(-1)).toBeCloseTo(73.81, 10)
    })

    it("rejects a leg without a finite range or a point count", () => {
        expect(generateLeg({ from: Number.NaN, to: 1, points: 4, seed: 1, sigma: 0.2 })).toEqual([])
        expect(generateLeg({ from: 0, to: 1, points: 0, seed: 1, sigma: 0.2 })).toEqual([])
    })

    it("joins two legs at the kink without duplicating it", () => {
        const joined = appendLegs([61, 70, 79.31], [79.31, 73, 67.1])

        expect(joined).toEqual([61, 70, 79.31, 73, 67.1])
    })

    it("keeps the shorter side when one leg is empty", () => {
        expect(appendLegs([], [1, 2])).toEqual([1, 2])
        expect(appendLegs([1, 2], [])).toEqual([1, 2])
    })
})

describe("the period closes", () => {
    it("closes both period one rides at the same price", () => {
        expect(summarizePricePath(udpPeriod1())?.close).toBeCloseTo(PRICE_PATH_CLOSE_PERIOD_1, 10)
        expect(summarizePricePath(dupPeriod1())?.close).toBeCloseTo(PRICE_PATH_CLOSE_PERIOD_1, 10)
    })

    it("closes the shared second period above both period one rides", () => {
        const period2 = appendLegs(generateLeg(PRICE_PATH_LEGS.period2Dip), generateLeg(PRICE_PATH_LEGS.period2Climb))

        expect(summarizePricePath(period2)?.close).toBeCloseTo(PRICE_PATH_CLOSE_PERIOD_2, 10)
    })

    it("keeps the dip below the climb", () => {
        const udp = summarizePricePath(udpPeriod1())
        const dup = summarizePricePath(dupPeriod1())
        if (udp === undefined || dup === undefined) {
            throw new Error("expected summaries")
        }

        expect(dup.min).toBeLessThan(61)
        expect(udp.max).toBeGreaterThan(61)
        expect(dup.belowStart).toBeGreaterThan(udp.belowStart)
    })

    it("stays deterministic for one seed and moves for another", () => {
        const reseeded: PricePathLeg = { ...PRICE_PATH_LEGS.udpClimb, seed: 7 }

        expect(generateLeg(reseeded)).toEqual(generateLeg({ ...PRICE_PATH_LEGS.udpClimb, seed: 7 }))
        expect(generateLeg(reseeded)).not.toEqual(generateLeg({ ...PRICE_PATH_LEGS.udpClimb, seed: 8 }))
    })
})

describe("the chart sample", () => {
    it("keeps the endpoints and caps the length", () => {
        const sampled = downsampleValues([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4)

        expect(sampled).toEqual([0, 3, 6, 9])
    })

    it("passes short paths through untouched", () => {
        expect(downsampleValues([1, 2], 10)).toEqual([1, 2])
        expect(downsampleValues([], 10)).toEqual([])
    })
})
