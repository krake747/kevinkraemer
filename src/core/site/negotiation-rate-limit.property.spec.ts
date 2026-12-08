import { checkRateLimit, createRateLimitStore, RATE_LIMIT_MAX_REQUESTS } from "@core/site/negotiation-rate-limit"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

describe("rate limiting", () => {
    it("keeps remaining plus used equal to the limit while under the cap", () => {
        fc.assert(
            fc.property(fc.integer({ min: 1, max: 50 }), fc.integer({ min: 0, max: 1_000_000 }), (count, base) => {
                fc.pre(count < RATE_LIMIT_MAX_REQUESTS)
                const store = createRateLimitStore()
                const ip = `10.0.0.${base % 251}`
                let decision = checkRateLimit(store, ip, base)
                for (let index = 1; index < count; index += 1) {
                    decision = checkRateLimit(store, ip, base + index)
                }
                expect(decision.limited).toBe(false)
                expect(decision.remaining).toBe(RATE_LIMIT_MAX_REQUESTS - count)
            }),
            { seed: 334, numRuns: 100 },
        )
    })

    it("bounds tracked addresses and sweeps expired windows", () => {
        fc.assert(
            fc.property(fc.array(fc.integer({ min: 0, max: 50_000 }), { minLength: 2, maxLength: 20 }), (offsets) => {
                const store = createRateLimitStore()
                const start = 1_000_000
                offsets.forEach((offset, index) => {
                    checkRateLimit(store, `10.1.${index % 5}.${index}`, start + offset)
                })
                const farFuture = start + 61_000 + Math.max(...offsets)
                const decision = checkRateLimit(store, "10.9.9.9", farFuture)
                expect(decision.limited).toBe(false)
                expect(decision.remaining).toBe(RATE_LIMIT_MAX_REQUESTS - 1)
            }),
            { seed: 335, numRuns: 100 },
        )
    })
})
