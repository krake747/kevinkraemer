import type { CatalogEntry } from "@core/site/catalog"
import * as v from "valibot"

export const TAPE_VERSION = 2

const PagePrintSchema = v.object({
    kind: v.literal("page"),
    path: v.string(),
    title: v.string(),
    description: v.string(),
    content: v.string(),
})

const NotePrintSchema = v.object({
    kind: v.literal("note"),
    id: v.string(),
    title: v.string(),
    description: v.string(),
    content: v.string(),
})

const TapePrintSchema = v.variant("kind", [PagePrintSchema, NotePrintSchema])

const PageSourceSchema = v.object({
    kind: v.literal("page"),
    path: v.string(),
    title: v.string(),
    description: v.string(),
})

const NoteSourceSchema = v.object({
    kind: v.literal("note"),
})

export const AskSourceSchema = v.variant("kind", [PageSourceSchema, NoteSourceSchema])

export type PagePrint = v.InferOutput<typeof PagePrintSchema>

type NotePrint = v.InferOutput<typeof NotePrintSchema>

export type TapePrint = v.InferOutput<typeof TapePrintSchema>

export type AskSource = v.InferOutput<typeof AskSourceSchema>

export const TapeFileSchema = v.object({
    version: v.number(),
    sourceHash: v.string(),
    prints: v.array(PagePrintSchema),
})

export type TapeFile = v.InferOutput<typeof TapeFileSchema>

export type BackgroundNote = {
    id: string
    title: string
    description: string
    body: string
}

export function tapePrintKey(print: TapePrint): string {
    if (print.kind === "note") {
        return `note:${print.id}`
    }

    return print.path
}

function toAskSource(print: TapePrint): AskSource {
    if (print.kind === "note") {
        return { kind: "note" }
    }

    return { kind: "page", path: print.path, title: print.title, description: print.description }
}

export function toAskSources(prints: readonly TapePrint[]): AskSource[] {
    const sources: AskSource[] = []
    for (const print of prints) {
        const source = toAskSource(print)
        if (source.kind === "note" && sources.some((listed) => listed.kind === "note")) {
            continue
        }
        sources.push(source)
    }

    return sources
}

export function buildNotePrints(notes: readonly BackgroundNote[]): NotePrint[] {
    return notes.map((note) => ({
        kind: "note" as const,
        id: note.id,
        title: note.title,
        description: note.description,
        content: note.body === "" ? note.description : note.body,
    }))
}

export function buildTape(
    loadContentForPath: (path: string) => string,
): (catalogEntries: CatalogEntry[]) => PagePrint[] {
    return (catalogEntries) => {
        return catalogEntries.map(({ path, title, description }) => {
            const content = loadContentForPath(path)
            return { kind: "page" as const, path, title, description, content: content === "" ? description : content }
        })
    }
}
