import { SEARCH_PLACEHOLDER } from "@core/search/pagefind"
import { CommandPaletteHints } from "@features/command-palette/hints"
import { CommandPaletteProvider, useCommandPalette } from "@features/command-palette/provider"
import { CommandPaletteRowItem } from "@features/command-palette/row-item"
import { useIsCoarsePointer } from "@pattern/pointer-kind"
import { RegisterFailed } from "@pattern/register"
import { usePreloadRoute } from "@solidjs/router"
import { isServer } from "@solidjs/web"
import { inputHints } from "@ui-sdk/core"
import { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandList } from "@ui/command"
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "@ui/dialog"
import { Errored, For, createEffect, latest, onCleanup, type VoidProps } from "solid-js"

export function CommandPaletteDialog(props: VoidProps<{ open: boolean; onOpenChange: (next: boolean) => void }>) {
    return (
        <CommandPaletteProvider close={() => props.onOpenChange(false)}>
            <CommandPaletteDialogBody open={props.open} onOpenChange={props.onOpenChange} />
        </CommandPaletteProvider>
    )
}

function CommandPaletteDialogBody(props: VoidProps<{ open: boolean; onOpenChange: (next: boolean) => void }>) {
    const { state, actions } = useCommandPalette()
    const isCoarsePointer = useIsCoarsePointer()
    const searchHints = inputHints("search")
    const preload = usePreloadRoute()

    const preloadHighlighted = (rowId: string | null) => {
        if (rowId === null) {
            return
        }
        const row = state
            .groups()
            .flatMap((group) => group.rows)
            .find((candidate) => candidate.rowId === rowId)
        if (row?.href !== undefined) {
            preload(row.href)
        }
    }

    const closeOnEscape = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || !props.open) {
            return
        }
        event.preventDefault()
        event.stopPropagation()
        props.onOpenChange(false)
    }

    if (!isServer) {
        document.addEventListener("keydown", closeOnEscape, true)

        onCleanup(() => document.removeEventListener("keydown", closeOnEscape, true))
    }

    createEffect(
        () => props.open,
        (isOpen) => {
            if (isOpen) {
                actions.reset()
            }
        },
    )

    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            <DialogBackdrop />
            <DialogContent align="top" initialFocus={isCoarsePointer() ? "content" : "#command-palette-input"}>
                <DialogTitle class="sr-only">Command palette</DialogTitle>
                <Command
                    query={latest(state.input)}
                    onQueryChange={actions.update}
                    onValueChange={preloadHighlighted}
                    filter={false}
                    autoHighlight
                    onAction={(rowId) => {
                        actions.run(rowId)
                    }}
                >
                    <div class="flex items-center gap-2 border-b border-kk-line px-4 focus-within:border-emerald-600 dark:focus-within:border-emerald-400">
                        <span aria-hidden="true" class="font-mono text-sm text-emerald-800 dark:text-emerald-400">
                            $
                        </span>
                        <CommandInput
                            id="command-palette-input"
                            aria-label="Search commands and pages"
                            placeholder={SEARCH_PLACEHOLDER}
                            autocomplete={searchHints.autoComplete}
                            autocapitalize={searchHints.autoCapitalize}
                            spellcheck={searchHints.spellCheck !== "false"}
                            enterkeyhint={searchHints.enterKeyHint}
                            inputmode={searchHints.inputMode}
                        />
                    </div>
                    <Errored
                        fallback={(error, retry) => (
                            <RegisterFailed title="$ grep: search failed" message={String(error())} onRetry={retry} />
                        )}
                    >
                        <CommandEmpty>
                            <div class="px-4 py-6 text-center">
                                <span class="text-stone-600 dark:text-stone-400">command not found:</span>{" "}
                                <span class="text-stone-700 dark:text-stone-300">{state.input().trim()}</span>
                            </div>
                        </CommandEmpty>
                        <CommandList>
                            <For each={state.groups()} keyed={(group) => group.key}>
                                {(group) => (
                                    <CommandGroup>
                                        <CommandGroupLabel>{group().label}</CommandGroupLabel>
                                        <For each={group().rows} keyed={(row) => row.rowId}>
                                            {(row) => <CommandPaletteRowItem row={row()} />}
                                        </For>
                                    </CommandGroup>
                                )}
                            </For>
                        </CommandList>
                        <CommandPaletteHints />
                    </Errored>
                </Command>
            </DialogContent>
        </Dialog>
    )
}
