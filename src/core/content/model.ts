import type { FlowName } from "@core/content/graphs"
import type { ProjectCategory } from "@core/content/project-category"
import { compareDatesDesc } from "@core/time/date"
import { fuzzyScore } from "@ui-sdk/core/text-match"

export type GraphFlowSpec =
    | { kind: "single"; title: string; flow: FlowName }
    | { kind: "compare"; title: string; flow: FlowName; compare: FlowName; third?: FlowName }

export type LogTocEntry = {
    id: string
    text: string
}

export type LogEntry = {
    id: string
    title: string
    description: string
    date: string
    tags: string[]
    body: string
    html: string
    graphs: GraphFlowSpec[]
    toc: LogTocEntry[]
}

export type AboutEntry = {
    id: string
    title: string
    order: number
    html: string
    graphs: GraphFlowSpec[]
}

export type EmploymentPeriod = { kind: "current"; start: string } | { kind: "past"; start: string; end: string }

export type ExperienceEntry = {
    id: string
    company: string
    role: string
    location: string
    startDate: string
    endDate: string | null
    order: number
    responsibilities: string[]
}

type UsesItemBase = {
    name: string
    note: string
}

export type UsesItem =
    | (UsesItemBase & { kind: "link"; href: string; ariaLabel?: string })
    | (UsesItemBase & { kind: "text" })

type UsesGroupLayout = "rows" | "daily" | "hardware" | "plain"

export type UsesGroup = {
    label: string
    note?: string
    layout: UsesGroupLayout
    items: UsesItem[]
}

export type UsesSection = {
    id: string
    label: string
    order: number
    groups: UsesGroup[]
}

export type ProjectDecision = {
    title: string
    reason: string
}

type ProjectFigure = {
    value: string
    label: string
    source?: "prerender-routes" | "manual"
}

export type Project = {
    id: string
    name: string
    tagline: string
    category?: ProjectCategory
    featured: boolean
    status: string
    year?: number
    stack: string[]
    role: string
    liveUrl?: string
    repoUrl?: string
    figure?: ProjectFigure
    order: number
    problem: string
    decisions: ProjectDecision[]
    implementation?: string[]
    tradeoffs: ProjectDecision[]
    html: string
    graphs: GraphFlowSpec[]
}

export type BackgroundNote = {
    id: string
    title: string
    description: string
    visibility: "about" | "ama"
    order: number
    tags: string[]
    links: string[]
    body: string
    html: string
}

export type ContentBundle = {
    meta: { cvUpdated: string; usesUpdated: string; buildDate: string; buildYear: number; version: number }
    logs: LogEntry[]
    about: AboutEntry[]
    background: BackgroundNote[]
    experience: ExperienceEntry[]
    uses: UsesSection[]
    credits: UsesSection[]
    projects: Project[]
}

export function findById<T extends { id: string }>(items: readonly T[], id: string | undefined): T | undefined {
    return id === undefined ? undefined : items.find((item) => item.id === id)
}

function compareByDateDesc(dateA: { date: string }, dateB: { date: string }): number {
    return compareDatesDesc(dateA.date, dateB.date)
}

export function sortByDateDesc<T extends { date: string }>(items: readonly T[]): T[] {
    return items.toSorted(compareByDateDesc)
}

export function getRecentLogEntries(entries: readonly LogEntry[], maxEntries: number): LogEntry[] {
    return sortByDateDesc(entries).slice(0, maxEntries)
}

export function getAllTags(entries: readonly LogEntry[]): string[] {
    return [...new Set(entries.flatMap((entry) => entry.tags))].toSorted()
}

export function getRelatedLogEntries(
    entries: readonly LogEntry[],
    currentId: string,
    tags: string[],
    maxEntries: number,
): LogEntry[] {
    const related = entries.filter((entry) => entry.id !== currentId && entry.tags.some((tag) => tags.includes(tag)))
    return sortByDateDesc(related).slice(0, maxEntries)
}

type FilterableLogEntry = Pick<LogEntry, "tags" | "title" | "description">

function matchesTags(entry: FilterableLogEntry, selectedTags: string[]): boolean {
    return selectedTags.length === 0 || selectedTags.some((tag) => entry.tags.includes(tag))
}

function matchesQuery(entry: FilterableLogEntry, normalizedQuery: string): boolean {
    return (
        normalizedQuery.length === 0 ||
        fuzzyScore(entry.title, normalizedQuery) > 0 ||
        fuzzyScore(entry.description, normalizedQuery) > 0
    )
}

export function filterLogEntries<T extends FilterableLogEntry>(
    entries: readonly T[],
    selectedTags: string[],
    rawQuery: string,
): T[] {
    const normalizedQuery = rawQuery.trim()
    return entries.filter((entry) => matchesTags(entry, selectedTags) && matchesQuery(entry, normalizedQuery))
}

export function filterNewestFirst<T extends FilterableLogEntry & { date: string }>(
    entries: readonly T[],
    selectedTags: string[],
    rawQuery: string,
): T[] {
    return sortByDateDesc(filterLogEntries(entries, selectedTags, rawQuery))
}

export function sortByOrder<T extends { order: number }>(entries: readonly T[]): T[] {
    return entries.toSorted((entryA, entryB) => entryA.order - entryB.order)
}

export function projectStatusLine(project: Pick<Project, "category" | "status" | "year">): string {
    const parts = [project.category, project.status, project.year].filter(
        (part): part is string | number => part !== undefined,
    )
    return parts.join(" · ")
}
