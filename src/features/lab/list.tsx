import type { LabEntry } from "@features/lab/registry"
import { Anchor } from "@ui/anchor"
import { For, type VoidProps } from "solid-js"

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <li class="group border-t border-kk-line/80 py-5">
                        <span class="inline-block transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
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
                    </li>
                )}
            </For>
        </ul>
    )
}
