import {
    ABOUT_BACKGROUND_BODY,
    ABOUT_BACKGROUND_HEADING,
    ABOUT_OUTSIDE_BODY,
    ABOUT_OUTSIDE_HEADING,
    ABOUT_WORK_BODY,
    ABOUT_WORK_HEADING,
} from "@core/content/about-page"
import type { BackgroundNote } from "@core/content/model"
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
    title: v.string(),
})

export const AskSourceSchema = v.variant("kind", [PageSourceSchema, NoteSourceSchema])

export type PagePrint = v.InferOutput<typeof PagePrintSchema>

export type TapePrint = v.InferOutput<typeof TapePrintSchema>

export type AskSource = v.InferOutput<typeof AskSourceSchema>

export const TapeFileSchema = v.object({
    version: v.number(),
    sourceHash: v.string(),
    prints: v.array(TapePrintSchema),
})

export type TapeFile = v.InferOutput<typeof TapeFileSchema>

export function tapePrintKey(print: TapePrint): string {
    if (print.kind === "note") {
        return `note:${print.id}`
    }

    return print.path
}

export function toAskSource(print: TapePrint): AskSource {
    if (print.kind === "note") {
        return { kind: "note", title: print.title }
    }

    return { kind: "page", path: print.path, title: print.title, description: print.description }
}

export function buildNotePrints(notes: readonly BackgroundNote[]): TapePrint[] {
    return notes.map((note) => ({
        kind: "note" as const,
        id: note.id,
        title: note.title,
        description: note.description,
        content: note.body === "" ? note.description : note.body,
    }))
}

export function buildAboutContent(notes: readonly BackgroundNote[]): string {
    const sections = [
        `${ABOUT_BACKGROUND_HEADING}\n\n${ABOUT_BACKGROUND_BODY}`,
        `${ABOUT_WORK_HEADING}\n\n${ABOUT_WORK_BODY}`,
        `${ABOUT_OUTSIDE_HEADING}\n\n${ABOUT_OUTSIDE_BODY}`,
    ]
    const noteSections = notes.map((note) => `${note.title}\n\n${note.body}`)
    return [...sections, ...noteSections].join("\n\n")
}

export function buildTape(
    loadContentForPath: (path: string) => string,
): (catalogEntries: CatalogEntry[]) => TapePrint[] {
    return (catalogEntries) => {
        return catalogEntries.map(({ path, title, description }) => {
            const content = loadContentForPath(path)
            return { kind: "page" as const, path, title, description, content: content === "" ? description : content }
        })
    }
}
