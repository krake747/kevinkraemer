import { MAX_BODY_BYTES, bodyExceedsByteLimit } from "@core/ask/body"
import * as fc from "fast-check"
import { describe, expect, it } from "vite-plus/test"

describe("request body cap", () => {
    it("measures the cap in UTF-8 bytes instead of characters", () => {
        fc.assert(
            fc.property(fc.string({ maxLength: 200 }), (input) => {
                const byteLength = new TextEncoder().encode(input).length
                expect(bodyExceedsByteLimit(input)).toBe(byteLength > MAX_BODY_BYTES)
            }),
            { seed: 52, numRuns: 300 },
        )
    })

    it("rejects multibyte payloads that fit in characters but not in bytes", () => {
        fc.assert(
            fc.property(fc.integer({ min: 8200, max: 16000 }), (count) => {
                const body = "é".repeat(count)
                expect(body.length).toBeLessThanOrEqual(MAX_BODY_BYTES)
                expect(bodyExceedsByteLimit(body)).toBe(true)
            }),
            { seed: 53, numRuns: 50 },
        )
    })
})
