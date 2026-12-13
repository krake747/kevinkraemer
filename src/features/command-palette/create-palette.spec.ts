import type { SearchHit } from "@core/search/pagefind"
import { getCommandPaletteCommands, type CommandPaletteActionId } from "@features/command-palette/commands"
import { buildCommandPaletteGroups } from "@features/command-palette/create-palette"
import { describe, expect, it } from "vite-plus/test"

function makePaletteDeps() {
    const navigated: string[] = []
    const documents: string[] = []
    const external: string[] = []
    const actions: CommandPaletteActionId[] = []
    const calls = { closed: 0, navigated, documents, external, actions }
    return {
        calls,
        paletteDeps: {
            close: () => {
                calls.closed += 1
            },
            navigate: (href: string) => {
                calls.navigated.push(href)
            },
            openDocument: (href: string) => {
                calls.documents.push(href)
            },
            openExternal: (href: string) => {
                calls.external.push(href)
            },
            runAction: (id: CommandPaletteActionId) => {
                calls.actions.push(id)
            },
        },
    }
}

function findRow(label: string, hits: SearchHit[] = []) {
    const { paletteDeps, calls } = makePaletteDeps()
    const groups = buildCommandPaletteGroups(getCommandPaletteCommands(), hits, paletteDeps)
    const row = groups.flatMap((group) => group.rows).find((candidate) => candidate.label === label)
    return { row, calls }
}

describe("palette rows", () => {
    it("navigates and closes for a route", () => {
        const { row, calls } = findRow("~/career")
        row?.run()
        expect(calls.navigated).toEqual(["/career"])
        expect(calls.closed).toBe(1)
    })

    it("opens externally and closes for a link", () => {
        const { row, calls } = findRow("github")
        row?.run()
        expect(calls.external).toEqual(["https://github.com/krake747"])
        expect(calls.closed).toBe(1)
    })

    it("loads a document and closes without a client route", () => {
        const { row, calls } = findRow("~/scalar")
        row?.run()
        expect(calls.documents).toEqual(["/scalar"])
        expect(calls.navigated).toEqual([])
        expect(calls.closed).toBe(1)
    })

    it("dispatches an action without closing first", () => {
        const { row, calls } = findRow("copy email")
        row?.run()
        expect(calls.actions).toEqual(["copy-email"])
        expect(calls.closed).toBe(0)
    })

    it("navigates to a search hit", () => {
        const { row, calls } = findRow("Log entry", [
            { title: "Log entry", excerpt: "excerpt", href: "/logs/log-entry" },
        ])
        row?.run()
        expect(calls.navigated).toEqual(["/logs/log-entry"])
        expect(calls.closed).toBe(1)
    })

    it("carries the copied label only on the copy action", () => {
        const { paletteDeps } = makePaletteDeps()
        const rows = buildCommandPaletteGroups(getCommandPaletteCommands(), [], paletteDeps).flatMap(
            (group) => group.rows,
        )
        expect(rows.find((row) => row.label === "copy email")?.flash).toEqual({
            kind: "flash",
            id: "copy-email",
            label: "email copied",
        })
        expect(rows.find((row) => row.label === "download cv")?.flash).toEqual({ kind: "none" })
    })

    it("exposes href only on navigation rows", () => {
        const { paletteDeps } = makePaletteDeps()
        const rows = buildCommandPaletteGroups(
            getCommandPaletteCommands(),
            [{ title: "Log entry", excerpt: "excerpt", href: "/logs/log-entry" }],
            paletteDeps,
        ).flatMap((group) => group.rows)
        expect(rows.find((row) => row.label === "~/career")?.href).toBe("/career")
        expect(rows.find((row) => row.label === "Log entry")?.href).toBe("/logs/log-entry")
        expect(rows.find((row) => row.label === "~/scalar")?.href).toBeUndefined()
        expect(rows.find((row) => row.label === "copy email")?.href).toBeUndefined()
        expect(rows.find((row) => row.label === "github")?.href).toBeUndefined()
    })
})
