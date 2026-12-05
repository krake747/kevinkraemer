import { PAGEFIND_DEBOUNCE_MS, type SearchHit } from "@core/search/pagefind"
import {
    getCommandPaletteCommands,
    matchCommandPaletteCommands,
    type CommandPaletteActionId,
    type CommandPaletteCommand,
} from "@features/command-palette/commands"
import { createDebouncedInput } from "@pattern/create-debounced-input"
import { createPagefindSearch } from "@pattern/create-pagefind-search"
import { createMemo, createSignal } from "solid-js"

type CommandPaletteRowFlash = { kind: "flash"; id: CommandPaletteActionId; label: string } | { kind: "none" }

type CommandPaletteRowAction =
    | { kind: "navigate"; href: string }
    | { kind: "document"; href: string }
    | { kind: "external"; href: string }
    | { kind: "runAction"; id: CommandPaletteActionId }

export type CommandPaletteRow = {
    rowId: string
    label: string
    icon: CommandPaletteCommand["icon"]
    flash: CommandPaletteRowFlash
    href?: string
    run: () => void
}

export type CommandPaletteGroup = {
    key: string
    label: string
    rows: CommandPaletteRow[]
}

type CommandPaletteDependencies = {
    close: () => void
    navigate: (href: string) => void
    openDocument: (href: string) => void
    openExternal: (href: string) => void
    runAction: (id: CommandPaletteActionId) => void
}

const GROUP_LABELS = [
    ["pages", "$ ls pages/"],
    ["actions", "$ alias"],
] as const

function commandRowId(command: CommandPaletteCommand): string {
    return command.kind === "action" ? `cmd-action-${command.id}` : `cmd-${command.kind}-${command.href}`
}

function executeRowAction(action: CommandPaletteRowAction, paletteDeps: CommandPaletteDependencies): void {
    switch (action.kind) {
        case "navigate": {
            paletteDeps.close()
            paletteDeps.navigate(action.href)

            return
        }
        case "document": {
            paletteDeps.close()
            paletteDeps.openDocument(action.href)

            return
        }
        case "external": {
            paletteDeps.close()
            paletteDeps.openExternal(action.href)

            return
        }
        case "runAction": {
            paletteDeps.runAction(action.id)

            return
        }
        default: {
            const exhaustive: never = action
            return exhaustive
        }
    }
}

function rowAction(command: CommandPaletteCommand): CommandPaletteRowAction {
    switch (command.kind) {
        case "route": {
            return { kind: "navigate", href: command.href }
        }
        case "document": {
            return { kind: "document", href: command.href }
        }
        case "external": {
            return { kind: "external", href: command.href }
        }
        case "action": {
            return { kind: "runAction", id: command.id }
        }
        default: {
            const exhaustive: never = command
            return exhaustive
        }
    }
}

function rowFlash(command: CommandPaletteCommand): CommandPaletteRowFlash {
    if (command.kind === "action" && command.flashLabel !== undefined) {
        return { kind: "flash", id: command.id, label: command.flashLabel }
    }

    return { kind: "none" }
}

function commandRow(command: CommandPaletteCommand, paletteDeps: CommandPaletteDependencies): CommandPaletteRow {
    const action = rowAction(command)
    return {
        rowId: commandRowId(command),
        label: command.label,
        icon: command.icon,
        flash: rowFlash(command),
        href: action.kind === "navigate" ? action.href : undefined,
        run: () => executeRowAction(action, paletteDeps),
    }
}

function hitRow(hit: SearchHit, paletteDeps: CommandPaletteDependencies): CommandPaletteRow {
    const action: CommandPaletteRowAction = { kind: "navigate", href: hit.href }
    return {
        rowId: `hit-${hit.href}`,
        label: hit.title,
        icon: null,
        flash: { kind: "none" },
        href: action.href,
        run: () => executeRowAction(action, paletteDeps),
    }
}

function hasRows(group: CommandPaletteGroup): boolean {
    return group.rows.length > 0
}

function toCommandRow(paletteDeps: CommandPaletteDependencies): (command: CommandPaletteCommand) => CommandPaletteRow {
    return (command) => commandRow(command, paletteDeps)
}

function toHitRow(paletteDeps: CommandPaletteDependencies): (hit: SearchHit) => CommandPaletteRow {
    return (hit) => hitRow(hit, paletteDeps)
}

function toCommandGroup(
    commands: CommandPaletteCommand[],
    paletteDeps: CommandPaletteDependencies,
): (label: readonly ["pages" | "actions", string]) => CommandPaletteGroup {
    return ([key, label]) => ({
        key,
        label,
        rows: commands.filter((command) => command.group === key).map(toCommandRow(paletteDeps)),
    })
}

export function buildCommandPaletteGroups(
    commands: CommandPaletteCommand[],
    hits: SearchHit[],
    paletteDeps: CommandPaletteDependencies,
): CommandPaletteGroup[] {
    return [
        ...GROUP_LABELS.map(toCommandGroup(commands, paletteDeps)),
        { key: "hits", label: "$ grep -r", rows: hits.map(toHitRow(paletteDeps)) },
    ].filter(hasRows)
}

export function createCommandPalette(paletteDeps: CommandPaletteDependencies) {
    const commands = getCommandPaletteCommands()
    const [query, setQuery] = createSignal("")
    const {
        input,
        update,
        reset: resetInput,
    } = createDebouncedInput({
        commitValue: (inputText) => setQuery(inputText),
        waitMs: PAGEFIND_DEBOUNCE_MS,
        sourceValue: () => "",
    })
    const { hits, isLoading } = createPagefindSearch(query)
    const groups = createMemo(() =>
        buildCommandPaletteGroups(matchCommandPaletteCommands(input(), commands), hits(), paletteDeps),
    )
    const rows = createMemo(() => groups().flatMap((group) => group.rows))
    const run = (rowId: string) => {
        const row = rows().find((candidate) => candidate.rowId === rowId)
        if (row !== undefined) {
            row.run()
        }
    }
    const reset = () => {
        resetInput()
        setQuery("")
    }
    return { input, groups, update, reset, run, isLoading }
}
