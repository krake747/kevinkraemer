import type { LabEntry } from "@features/lab/registry"
import { Anchor } from "@ui/anchor"
import { For, type VoidProps } from "solid-js"

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <li class="group flex items-baseline gap-4 border-t border-kk-line/80 py-5">
                        <span class="inline-block shrink-0 transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
                            <Anchor
                                href={lab.href}
                                preload="viewport"
                                variant="muted"
                                size="base"
                                class="hit-area-y-5 group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400"
                            >
                                {lab.name}
                            </Anchor>
                        </span>
                        <p class="min-w-0 flex-1 font-sans text-sm text-pretty text-stone-600 dark:text-stone-400">
                            {lab.tagline}
                        </p>
                    </li>
                )}
            </For>
        </ul>
    )
}
