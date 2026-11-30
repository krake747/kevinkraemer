import { sortByDateDesc } from "@core/content/model"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

describe("log ordering", () => {
    it("lists the newest entry first for arbitrary dates", () => {
        fc.assert(
            fc.property(
                fc.array(fc.integer({ min: 946684800000, max: 1893456000000 }), { minLength: 1, maxLength: 20 }),
                (stamps) => {
                    const items = stamps.map((stamp, index) => ({
                        id: `${index}`,
                        date: new Date(stamp).toISOString(),
                    }))
                    const sorted = sortByDateDesc(items)
                    for (let index = 1; index < sorted.length; index += 1) {
                        const previous = new Date(sorted[index - 1]?.date ?? 0).valueOf()
                        const current = new Date(sorted[index]?.date ?? 0).valueOf()
                        expect(previous).toBeGreaterThanOrEqual(current)
                    }
                    expect(sorted).toHaveLength(items.length)
                },
            ),
            { seed: 452, numRuns: 200 },
        )
    })

    it("keeps the newest total when capping arbitrary lists", () => {
        fc.assert(
            fc.property(
                fc.array(fc.integer({ min: 946684800000, max: 1893456000000 }), { minLength: 1, maxLength: 20 }),
                fc.integer({ min: 1, max: 20 }),
                (stamps, limit) => {
                    const items = stamps.map((stamp, index) => ({
                        id: `${index}`,
                        date: new Date(stamp).toISOString(),
                    }))
                    const sorted = sortByDateDesc(items)
                    const capped = sorted.slice(0, limit)
                    expect(capped.length).toBeLessThanOrEqual(limit)
                    expect(capped[0]).toEqual(sorted[0])
                },
            ),
            { seed: 453, numRuns: 200 },
        )
    })
})
