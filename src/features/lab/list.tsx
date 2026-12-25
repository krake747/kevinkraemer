import type { LabEntry, LabFigure } from "@features/lab/registry"
import { Anchor } from "@ui/anchor"
import { ChevronRightIcon } from "@ui/icon"
import { For, Show, type VoidProps } from "solid-js"

function LabListFigure(props: VoidProps<{ figure: LabFigure }>) {
    return (
        <p class="flex flex-col gap-1 font-mono tabular-nums">
            <span class="text-3xl text-stone-900 dark:text-stone-100">{props.figure.value}</span>
            <span class="text-xs text-stone-600 dark:text-stone-400">{props.figure.label}</span>
        </p>
    )
}

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
                        <div class="flex flex-col gap-4 md:w-60 md:shrink-0">
                            <div class="flex flex-col gap-2">
                                <Anchor
                                    href={lab.href}
                                    preload="viewport"
                                    variant="muted"
                                    size="2xl"
                                    class="w-fit after:absolute after:inset-0 after:content-[''] group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400"
                                >
                                    <span class="inline-block transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
                                        {lab.name}
                                    </span>
                                </Anchor>
                                <p class="flex flex-wrap items-center gap-x-3 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                                    <span>live</span>
                                    <span>estimation</span>
                                    <span>{lab.minutes} min</span>
                                    <span aria-hidden="true" class="inline-block size-2 bg-emerald-500/70" />
                                </p>
                            </div>
                            <Show when={lab.figure}>{(figure) => <LabListFigure figure={figure()} />}</Show>
                        </div>
                        <div class="flex flex-col gap-4 md:min-w-0 md:flex-1">
                            <p class="max-w-prose font-sans text-base/relaxed text-stone-700 dark:text-stone-300">
                                {lab.tagline}
                            </p>
                        </div>
                        <ChevronRightIcon class="pointer-events-none absolute top-11 right-0 size-4 shrink-0 text-stone-500 transition-colors duration-150 ease-out-quart md:static md:self-center dark:text-stone-400 group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400" />
                    </li>
                )}
            </For>
        </ul>
    )
}
