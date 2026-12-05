import { findById, getRelatedLogEntries, sortByDateDesc, type LogEntry } from "@core/content/model"

export type LogDetail = {
    logEntry: LogEntry
    older?: LogEntry
    newer?: LogEntry
    related: LogEntry[]
}

const RELATED_LIMIT = 3

export function resolveLogDetail(entries: readonly LogEntry[], slug: string | undefined): LogDetail | undefined {
    const sorted = sortByDateDesc(entries)
    const logEntry = findById(sorted, slug)
    if (logEntry === undefined) {
        return undefined
    }
    const index = sorted.indexOf(logEntry)

    return {
        logEntry,
        older: index + 1 < sorted.length ? sorted[index + 1] : undefined,
        newer: index > 0 ? sorted[index - 1] : undefined,
        related: getRelatedLogEntries(sorted, logEntry.id, logEntry.tags, RELATED_LIMIT),
    }
}
