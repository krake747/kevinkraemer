import type { LabEntry } from "@features/lab/registry"
import { Anchor } from "@ui/anchor"
import { For, type VoidProps } from "solid-js"

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <li class="flex items-baseline gap-4 border-t border-kk-line/80 py-5">
                        <Anchor
                            href={lab.href}
                            preload="viewport"
                            variant="muted"
                            size="base"
                            class="hit-area-y-1.5 shrink-0"
                        >
                            {lab.name}
                        </Anchor>
                        <p class="min-w-0 flex-1 font-sans text-sm text-pretty text-stone-600 dark:text-stone-400">
                            {lab.tagline}
                        </p>
                    </li>
                )}
            </For>
        </ul>
    )
}
