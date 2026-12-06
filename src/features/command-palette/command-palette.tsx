import { useShortcut, useShortcutHint } from "@ui-sdk/solid/shortcuts"
import { anchor } from "@ui/anchor"
import { cx } from "@ui/cva.config"
import { SearchIcon } from "@ui/icon"
import { Kbd } from "@ui/kbd"
import { Loading, Show, createSignal, lazy } from "solid-js"

const PaletteDialog = lazy(() =>
    import("@features/command-palette/dialog").then((module) => ({
        default: module.CommandPaletteDialog,
    })),
)

export function CommandPalette() {
    const [open, setOpen] = createSignal(false)
    const [mounted, setMounted] = createSignal(false)
    const shortcutHint = useShortcutHint("mod+k")

    const ensureMounted = () => {
        if (!mounted()) {
            setMounted(true)
        }
    }

    useShortcut(
        "mod+k",
        () => {
            ensureMounted()
            setOpen((wasOpen) => !wasOpen)
        },
        { description: "Open command palette" },
    )

    return (
        <>
            <button
                type="button"
                aria-label="Open command palette"
                aria-keyshortcuts={shortcutHint.ariaKeyshortcuts()}
                aria-haspopup="dialog"
                aria-expanded={open() ? "true" : "false"}
                onMouseEnter={ensureMounted}
                onFocusIn={ensureMounted}
                onClick={() => {
                    ensureMounted()
                    setOpen(true)
                }}
                class={cx(
                    "hit-area-x-3 hit-area-y-3 flex items-center gap-1.5",
                    anchor({ variant: "muted", size: "xs", underline: false }),
                )}
            >
                <SearchIcon class="size-4 opacity-70" />
                <Kbd>{shortcutHint.text()}</Kbd>
            </button>
            <Show when={mounted()}>
                <Loading fallback={null}>
                    <PaletteDialog open={open()} onOpenChange={setOpen} />
                </Loading>
            </Show>
        </>
    )
}
