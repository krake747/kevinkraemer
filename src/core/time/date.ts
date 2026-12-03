import { dateFormatter, toISODate } from "@ui-sdk/core/date"

function createUtcDateFormatter(month: "long" | "short"): (date: string | Date) => string {
    const format = dateFormatter("en-US", {
        year: "numeric",
        month,
        day: "numeric",
        timeZone: "UTC",
    })
    return (date) => format.format(new Date(date))
}

const formatLongDate = createUtcDateFormatter("long")
const formatShortDate = createUtcDateFormatter("short")

export function formatDateLong(date: string | Date): string {
    return formatLongDate(date)
}

export function formatDateShort(date: string | Date): string {
    return formatShortDate(date)
}

export function compareDatesDesc(dateA: string | Date, dateB: string | Date): number {
    return new Date(dateB).valueOf() - new Date(dateA).valueOf()
}

export function toDateOnly(date: string): string {
    return toISODate(date) ?? date.slice(0, 10)
}
