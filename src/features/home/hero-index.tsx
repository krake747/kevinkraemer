import { RecordRowLabel } from "@pattern/record"
import { StackRow } from "@pattern/stack"
import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

const HERO_INDEX = [
    { label: "projects", href: "/projects", display: "ls ~/projects" },
    { label: "logs", href: "/logs", display: "tail -f ~/logs" },
    { label: "contact", href: "/contact", display: "say hello" },
    { label: "ask", href: "/ama", display: 'echo "ask anything"' },
] as const

export function HomeHeroIndex() {
    return (
        <StackRow size="roomy">
            <nav aria-label="Site index">
                <dl class="flex flex-col gap-3 font-mono text-sm">
                    <For each={HERO_INDEX}>
                        {(heroLink) => (
                            <div class="flex items-baseline gap-3">
                                <RecordRowLabel class="w-20 shrink-0">{heroLink.label}</RecordRowLabel>
                                <dd class="min-w-0 flex-1">
                                    <Anchor
                                        href={heroLink.href}
                                        preload="viewport"
                                        variant="mono"
                                        size="sm"
                                        class="hit-area-y-2"
                                    >
                                        {heroLink.display}
                                    </Anchor>
                                </dd>
                            </div>
                        )}
                    </For>
                </dl>
            </nav>
            <div class="mt-8">
                <p class="flex items-center gap-2 font-mono text-xs text-stone-700 dark:text-stone-300">
                    <span aria-hidden="true" class="size-1.5 rounded-full bg-emerald-500" />
                    open, replies in 2d
                </p>
                <p class="mt-1 font-mono text-xs text-stone-600 dark:text-stone-400">Luxembourg, CET</p>
            </div>
        </StackRow>
    )
}
