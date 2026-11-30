import { isActiveFor, NAV_ENTRIES } from "@core/site/navigation"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

const exactEntries = NAV_ENTRIES.filter((entry) => entry.active === "exact" || entry.active === undefined)

describe("navigation active state", () => {
    it("tolerates trailing slashes on exact entries", () => {
        fc.assert(
            fc.property(fc.constantFrom(...exactEntries), fc.integer({ min: 1, max: 3 }), (entry, slashes) => {
                const bare = entry.href
                const slashed = `${bare}${"/".repeat(slashes)}`
                expect(isActiveFor(entry, slashed)).toBe(isActiveFor(entry, bare))
            }),
            { seed: 183, numRuns: 200 },
        )
    })

    it("ignores query and hash suffixes on exact entries", () => {
        fc.assert(
            fc.property(
                fc.constantFrom(...exactEntries),
                fc.constantFrom("?x=1", "?q=hello", "#section", "?x=1#section"),
                (entry, suffix) => {
                    expect(isActiveFor(entry, `${entry.href}${suffix}`)).toBe(true)
                },
            ),
            { seed: 184, numRuns: 200 },
        )
    })
})
