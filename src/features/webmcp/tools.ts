import { filterLogEntries, findById, getAllTags, type LogEntry } from "@core/content/model"
import { canonicalUrlFor } from "@core/site/urls"
import { compareDatesDesc, toDateOnly } from "@core/time/date"
import { clamp } from "@ui-sdk/core/number"
import { toJsonSchema, type JsonSchema } from "@valibot/to-json-schema"
import * as v from "valibot"

export type Navigate = (path: string) => void | Promise<void>

export type WebMcpTool = {
    name: string
    title: string
    description: string
    inputSchema: JsonSchema
    annotations?: { readOnlyHint?: boolean }
    execute: (rawInput: unknown) => Promise<unknown>
}

export type LogSearchResult = Pick<LogEntry, "id" | "title" | "description" | "tags"> & {
    date: string
    url: string
    markdownUrl: string
}

const slugPattern = /^[a-z0-9-]+$/
const logPath = /^\/logs\/([a-z0-9-]+)\/?$/
const defaultLimit = 10
const maxLimit = 50

const searchInputSchema = v.object({
    query: v.optional(
        v.pipe(
            v.string(),
            v.description("Words that must appear in a title or description. Leave it empty to list everything."),
        ),
        "",
    ),
    tags: v.optional(
        v.pipe(v.array(v.string()), v.description('Topic filters, such as "agents" or "craft". Any match counts.')),
        [],
    ),
    limit: v.optional(
        v.pipe(
            v.number(),
            v.integer(),
            v.minValue(1),
            v.maxValue(maxLimit),
            v.description(`Maximum results, defaults to ${defaultLimit}, capped at ${maxLimit}.`),
        ),
        defaultLimit,
    ),
})

const readLogInputSchema = v.object({
    id: v.optional(v.pipe(v.string(), v.description("The id of the entry, as returned by search_logs."))),
})

const pagePathByName = new Map([
    ["home", "/"],
    ["logs", "/logs"],
    ["log", "/logs"],
    ["cv", "/cv"],
    ["about", "/about"],
    ["projects", "/projects"],
    ["contact", "/contact"],
])

const pageNames = [...pagePathByName.keys()]

const openPageInputSchema = v.object({
    page: v.pipe(v.picklist(pageNames), v.description("The page to open.")),
    id: v.optional(v.pipe(v.string(), v.description('The log entry id, required when the page is "log".'))),
})

export type LogSearchInput = v.InferOutput<typeof searchInputSchema>

const emptySearchInput: LogSearchInput = v.parse(searchInputSchema, {})
const searchInputJsonSchema = toJsonSchema(searchInputSchema)
const readLogInputJsonSchema = toJsonSchema(readLogInputSchema)
const openPageInputJsonSchema = toJsonSchema(openPageInputSchema)

function textField(rawInput: unknown, fieldName: string): string | undefined {
    const fieldValue = fieldOf(rawInput)(fieldName)
    return typeof fieldValue === "string" ? fieldValue : undefined
}

function fieldOf(rawInput: unknown): (fieldName: string) => unknown {
    return (fieldName) => (hasField(rawInput, fieldName) ? rawInput[fieldName] : undefined)
}

function clampedLimit(rawLimit: unknown): unknown {
    if (typeof rawLimit !== "number" || !Number.isFinite(rawLimit)) {
        return rawLimit
    }
    return clamp(Math.trunc(rawLimit), 1, maxLimit)
}

export function parseSearchInput(rawInput: unknown): LogSearchInput {
    const field = fieldOf(rawInput)
    const candidate = isObject(rawInput)
        ? {
              query: field("query"),
              tags: field("tags"),
              limit: clampedLimit(field("limit")),
          }
        : rawInput
    const parsed = v.safeParse(v.optional(searchInputSchema, emptySearchInput), candidate)
    return parsed.success ? { ...parsed.output, query: parsed.output.query.trim() } : emptySearchInput
}

export function searchLogEntries(
    entries: readonly LogEntry[],
    rawInput: unknown,
): {
    total: number
    results: LogSearchResult[]
} {
    const searchInput = parseSearchInput(rawInput)
    const matches = filterLogEntries(entries, searchInput.tags, searchInput.query).toSorted((entryA, entryB) =>
        compareDatesDesc(entryA.date, entryB.date),
    )
    return {
        total: matches.length,
        results: matches.slice(0, searchInput.limit).map(toSearchResult),
    }
}

export function logIdFromPath(pathname: string): string | undefined {
    return logPath.exec(pathname)?.[1]
}

function logEntryPath(rawInput: unknown): string {
    const id = textField(rawInput, "id")
    if (id === undefined || !slugPattern.test(id)) {
        throw new Error('The "log" page needs the id of a log entry.')
    }
    return `/logs/${id}`
}

function staticPagePath(page: string | undefined): string {
    const path = page === undefined ? undefined : pagePathByName.get(page)
    if (path === undefined) {
        throw new Error(`The page must be one of ${pageNames.map((name) => `"${name}"`).join(", ")}.`)
    }
    return path
}

export function logPagePath(rawInput: unknown): string {
    const page = textField(rawInput, "page")
    if (page === "log") {
        return logEntryPath(rawInput)
    }
    return staticPagePath(page)
}

export function webMcpTools(entries: readonly LogEntry[], navigate: Navigate): WebMcpTool[] {
    return [
        {
            name: "search_logs",
            title: "Search log entries",
            description:
                "Search Kevin Kraemer's log entries about software architecture, type systems, finance, and developer tooling. Returns the newest matches with their canonical URL and a Markdown URL to read.",
            inputSchema: withTagEnum(searchInputJsonSchema, getAllTags(entries)),
            annotations: { readOnlyHint: true },
            execute: async (rawInput) => searchLogEntries(entries, rawInput),
        },
        {
            name: "read_log",
            title: "Read a log entry",
            description:
                "Read a log entry as the authored Markdown, including YAML front matter. Omit the id to read the entry that is currently open.",
            inputSchema: readLogInputJsonSchema,
            annotations: { readOnlyHint: true },
            execute: async (rawInput) => readLogEntry(entries, rawInput),
        },
        {
            name: "open_page",
            title: "Open a page",
            description:
                "Open a page of the site in the browser: the home page, the log index, one log entry, the CV, about, projects, or contact.",
            inputSchema: openPageInputJsonSchema,
            annotations: { readOnlyHint: false },
            execute: async (rawInput) => {
                const path = logPagePath(rawInput)
                await navigate(path)
                return { path }
            },
        },
    ]
}

function tagItemsSchema(schema: JsonSchema): { tag: JsonSchema; items: JsonSchema } | undefined {
    const tag = schema.properties?.["tags"]
    if (tag === undefined || typeof tag === "boolean") {
        return undefined
    }
    const items = tag.items
    if (items === undefined || typeof items === "boolean" || Array.isArray(items)) {
        return undefined
    }
    return { tag, items }
}

function withTagEnum(schema: JsonSchema, tags: readonly string[]): JsonSchema {
    const tagSchemas = tagItemsSchema(schema)
    if (tagSchemas === undefined) {
        return schema
    }
    return {
        ...schema,
        properties: {
            ...schema.properties,
            tags: { ...tagSchemas.tag, items: { ...tagSchemas.items, enum: [...tags] } },
        },
    }
}

async function readLogEntry(entries: readonly LogEntry[], rawInput: unknown) {
    const parsed = v.safeParse(readLogInputSchema, rawInput)
    const requested = parsed.success ? parsed.output.id : undefined
    const id = requested ?? (typeof location === "undefined" ? undefined : logIdFromPath(location.pathname))
    if (id === undefined || !slugPattern.test(id)) {
        throw new Error("No log entry is open, pass the id of an entry as returned by search_logs.")
    }
    const entry = findById(entries, id)
    if (entry === undefined) {
        throw new Error(`There is no log entry with the id "${id}".`)
    }
    const markdownUrl = `/logs/${entry.id}.md`
    const response = await fetch(markdownUrl)
    if (!response.ok) {
        throw new Error(`Failed to read "${id}" (${response.status}).`)
    }
    return {
        id: entry.id,
        title: entry.title,
        url: canonicalUrlFor(`/logs/${entry.id}`),
        markdownUrl,
        markdown: await response.text(),
    }
}

function toSearchResult(logEntry: LogEntry): LogSearchResult {
    return {
        id: logEntry.id,
        title: logEntry.title,
        description: logEntry.description,
        date: toDateOnly(logEntry.date),
        tags: logEntry.tags,
        url: canonicalUrlFor(`/logs/${logEntry.id}`),
        markdownUrl: `/logs/${logEntry.id}.md`,
    }
}

function isObject(candidate: unknown): candidate is object {
    return typeof candidate === "object" && candidate !== null
}

type FieldMap<K extends string> = { [P in K]: unknown }

function hasField<K extends string>(candidate: unknown, fieldName: K): candidate is FieldMap<K> {
    return isObject(candidate) && fieldName in candidate
}
