import { compareDatesDesc, formatDateLong, formatDateShort, toDateOnly } from "@core/time/date"
import { describe, expect, it } from "vite-plus/test"

describe("dates", () => {
    it.each([
        ["2025-04-28T00:00:00.000Z", "April 28, 2025"],
        ["2025-01-01T00:00:00.000Z", "January 1, 2025"],
        ["2024-02-29T12:00:00.000Z", "February 29, 2024"],
        ["2025-12-31T23:59:59.000Z", "December 31, 2025"],
        ["2025-04-28T23:00:00.000Z", "April 28, 2025"],
    ] as const)("formats %s without shifting across timezones → %s", (input, expected) => {
        expect(formatDateLong(input)).toBe(expected)
    })

    it("formats short variant", () => {
        expect(formatDateShort("2025-04-28T00:00:00.000Z")).toBe("Apr 28, 2025")
        expect(formatDateShort(new Date("2025-04-28T00:00:00.000Z"))).toBe("Apr 28, 2025")
    })
})

describe("date comparison", () => {
    it("orders newer dates first", () => {
        expect(compareDatesDesc("2025-04-28T00:00:00.000Z", "2025-01-01T00:00:00.000Z")).toBeLessThan(0)
        expect(compareDatesDesc("2025-01-01T00:00:00.000Z", "2025-04-28T00:00:00.000Z")).toBeGreaterThan(0)
    })

    it("treats the same instant as equal across string and Date", () => {
        expect(compareDatesDesc("2025-04-28T00:00:00.000Z", new Date("2025-04-28T00:00:00.000Z"))).toBe(0)
    })
})

describe("date only", () => {
    it("keeps the calendar day of a timestamp", () => {
        expect(toDateOnly("2025-04-28T00:00:00.000Z")).toBe("2025-04-28")
    })

    it("keeps the calendar day at the end of the day", () => {
        expect(toDateOnly("2025-12-31T23:59:59.000Z")).toBe("2025-12-31")
    })

    it("passes a calendar day through", () => {
        expect(toDateOnly("2025-04-28")).toBe("2025-04-28")
    })
})
