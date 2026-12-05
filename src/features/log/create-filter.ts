import { filterLogEntries, getAllTags, sortByDateDesc, type LogEntry } from "@core/content/model"
import { toLogSummaries } from "@features/log/summaries"
import { createUrlQuery } from "@pattern/create-url-query"
import { useSearchParams } from "@solidjs/router"
import { createMemo, createSignal, onSettled } from "solid-js"

type LogFilterCounts = {
    shown: number
    total: number
}

export function createLogFilter(entries: () => LogEntry[]) {
    const summaries = createMemo(() => toLogSummaries(entries()))
    const tags = createMemo(() => getAllTags(entries()))
    const [searchParams, setSearchParams] = useSearchParams<{ tag?: string | string[] }>()
    const [isReady, setReady] = createSignal(false)

    onSettled(() => {
        setReady(true)
    })

    const urlQuery = createUrlQuery({ waitMs: 0 })

    const selectedTags = createMemo<string[]>(() => {
        const tag = searchParams.tag
        if (!isReady() || tag === undefined) {
            return []
        }

        return Array.isArray(tag) ? tag : [tag]
    })

    const toggleTag = (tag: string) => {
        const current = selectedTags()
        const nextTags = current.includes(tag)
            ? current.filter((selectedTag) => selectedTag !== tag)
            : [...current, tag]
        setSearchParams({ tag: nextTags.length > 0 ? nextTags : undefined }, { replace: true })
    }

    const clear = () => {
        urlQuery.clear({ tag: undefined })
    }

    const hasActiveFilters = createMemo(() => selectedTags().length > 0 || (urlQuery.query() ?? "").length > 0)

    const visibleEntries = createMemo(() =>
        sortByDateDesc(filterLogEntries(summaries(), selectedTags(), urlQuery.query() ?? "")),
    )

    const counts = createMemo<LogFilterCounts>(() => ({
        shown: visibleEntries().length,
        total: summaries().length,
    }))

    return {
        state: {
            input: urlQuery.input,
            query: urlQuery.query,
            tags,
            selectedTags,
            hasActiveFilters,
            visibleEntries,
            counts,
        },
        actions: { updateQuery: urlQuery.update, toggleTag, clear },
    }
}
