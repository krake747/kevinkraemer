import { getCurrentPageLabel, isActiveFor, TOP_NAV } from "@core/site/navigation"
import { useLocation, useRouteMatches } from "@solidjs/router"
import { anchor } from "@ui/anchor"
import { cx } from "@ui/cva.config"
import { DecorMark } from "@ui/decor-mark"
import { For, Show, createMemo, type ParentProps } from "solid-js"

export function Header(props: ParentProps) {
    const location = useLocation()
    const pageLabel = createMemo(() => getCurrentPageLabel(location.pathname))
    const matches = useRouteMatches()
    const sectionLinks = () => matches().at(-1)?.route.info?.sections ?? []

    return (
        <header
            data-pagefind-ignore
            class="fixed top-0 right-0 left-0 z-40 h-[calc(var(--header-h)+env(safe-area-inset-top))] border-b border-kk-line bg-kk-ground/95 pt-[env(safe-area-inset-top)] backdrop-blur-sm print:hidden"
        >
            <div class="flex h-full max-w-full items-stretch text-sm">
                <div class="relative flex shrink-0 items-center gap-2 border-r border-kk-line px-3 sm:px-4">
                    <a
                        href="/"
                        class="hit-area-x-5 hit-area-y-3.5 font-mono text-xs text-emerald-800 dark:text-emerald-300"
                        aria-label="Home"
                    >
                        KK
                    </a>
                    <DecorMark position="bottom-right" arm="short" />
                </div>
                <div class="flex flex-1 items-center border-r border-kk-line px-3 md:hidden">
                    <span class="font-mono text-xs text-stone-600 dark:text-stone-300">{pageLabel()}</span>
                </div>
                <div class="relative hidden flex-1 items-center justify-center border-r border-kk-line px-2 sm:px-4 md:flex">
                    <nav class="flex items-center gap-4">
                        <For each={TOP_NAV}>
                            {(navEntry) => {
                                const active = () => isActiveFor(navEntry, location.pathname)
                                return (
                                    <a
                                        href={navEntry.href}
                                        aria-current={active() ? "page" : undefined}
                                        class={cx(
                                            "hit-area-x-1 hit-area-y-3",
                                            anchor({ variant: "muted", size: "xs", underline: false }),
                                            active() && "text-emerald-800 dark:text-emerald-400",
                                        )}
                                    >
                                        {navEntry.label}
                                    </a>
                                )
                            }}
                        </For>
                    </nav>
                    <DecorMark position="bottom-right" arm="short" />
                </div>
                <div class="hidden flex-1 items-center justify-center border-r border-kk-line px-2 sm:px-4 md:flex">
                    <Show when={sectionLinks().length > 0}>
                        <nav class="flex items-center gap-4">
                            <For each={sectionLinks()}>
                                {(section) => (
                                    <a
                                        href={section.href}
                                        class={cx(
                                            "hit-area-x-1 hit-area-y-3",
                                            anchor({ variant: "muted", size: "xs", underline: false }),
                                        )}
                                    >
                                        {section.label}
                                    </a>
                                )}
                            </For>
                        </nav>
                    </Show>
                </div>
                <div class="relative flex shrink-0 items-center gap-2 px-2 sm:gap-3 sm:px-4">
                    <DecorMark position="bottom-left" arm="short" />
                    {props.children}
                </div>
            </div>
        </header>
    )
}
