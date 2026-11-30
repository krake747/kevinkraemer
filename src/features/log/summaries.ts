import type { LogEntry } from "@core/content/model"
import { formatReadTime } from "@core/time/read-time"

export type LogSummary = Pick<LogEntry, "id" | "title" | "description" | "date" | "tags"> & {
    readTime: string
}

export function toLogSummaries(entries: readonly LogEntry[]): LogSummary[] {
    return entries.map((logEntry) => ({
        id: logEntry.id,
        title: logEntry.title,
        description: logEntry.description,
        date: logEntry.date,
        tags: [...logEntry.tags],
        readTime: formatReadTime(logEntry.body),
    }))
}
