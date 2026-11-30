import { isNonEmpty, type NonEmpty } from "@core/non-empty"
import * as v from "valibot"

export type SearchHit = {
    title: string
    excerpt: string
    href: string
}

export type SearchFailure = "unavailable"

export type SearchOutcome =
    | { kind: "idle" }
    | { kind: "hits"; hits: NonEmpty<SearchHit>; total: number }
    | { kind: "empty" }
    | { kind: "failure"; failure: SearchFailure }

export const PAGEFIND_DEBOUNCE_MS = 120
export const MIN_QUERY_LENGTH = 2
export const SEARCH_PLACEHOLDER = "grep kevinkraemer.com"

const pagefindResultDataSchema = v.object({
    url: v.string(),
    excerpt: v.string(),
    meta: v.optional(v.object({ title: v.optional(v.string()) })),
})

export type PagefindResultData = v.InferOutput<typeof pagefindResultDataSchema>

export function decodeHtmlEntities(text: string): string {
    return text
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&apos;/g, "'")
        .replace(/&nbsp;/g, " ")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&#(\d+);/g, (_match, code: string) => String.fromCharCode(Number(code)))
        .replace(/&#x([0-9a-fA-F]+);/g, (_match, code: string) => String.fromCharCode(Number.parseInt(code, 16)))
        .replace(/&amp;/g, "&")
}

export function stripHtml(html: string): string {
    return decodeHtmlEntities(html.replace(/<[^>]*>/g, ""))
}

function toPageHref(href: string): string {
    if (!href.startsWith("/") || href === "/") {
        return href
    }
    const trimmed = href.replace(/\/+$/, "").replace(/\.html$/, "")
    if (trimmed === "" || trimmed === "/index") {
        return "/"
    }
    return trimmed
}

export function toSearchHit(result: PagefindResultData): SearchHit {
    return {
        title: result.meta?.title ?? result.url,
        excerpt: stripHtml(result.excerpt),
        href: toPageHref(result.url),
    }
}

function searchHits(hits: NonEmpty<SearchHit>, totalHits: number): SearchOutcome {
    return { kind: "hits", hits, total: totalHits }
}

export function toSearchOutcome(rawResults: unknown, totalHits: number): SearchOutcome {
    const parsedResults = v.safeParse(v.array(pagefindResultDataSchema), rawResults)
    if (!parsedResults.success) {
        return { kind: "failure", failure: "unavailable" }
    }
    const hits = parsedResults.output.map(toSearchHit)
    if (!isNonEmpty(hits)) {
        return { kind: "empty" }
    }
    return searchHits(hits, totalHits)
}
