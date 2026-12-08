import type { LabEntry, LabFigure } from "@features/lab/registry"
import { Anchor } from "@ui/anchor"
import { Badge } from "@ui/badge"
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
                    <li class="group flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
                        <div class="flex flex-col gap-4 md:w-60 md:shrink-0">
                            <div class="flex flex-col gap-2">
                                <span class="inline-block transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
                                    <Anchor
                                        href={lab.href}
                                        preload="viewport"
                                        variant="muted"
                                        size="2xl"
                                        class="hit-area-y-1.5 group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400"
                                    >
                                        {lab.name}
                                    </Anchor>
                                </span>
                                <p class="font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                                    {`live · estimation · ${lab.minutes} min`}
                                    <span aria-hidden="true" class="ml-2 inline-block size-2 bg-emerald-500/70" />
                                </p>
                            </div>
                            <Show when={lab.figure}>{(figure) => <LabListFigure figure={figure()} />}</Show>
                        </div>
                        <div class="flex flex-col gap-4 md:min-w-0 md:flex-1">
                            <p class="max-w-prose font-sans text-base/relaxed text-stone-700 dark:text-stone-300">
                                {lab.tagline}
                            </p>
                            <ul aria-label="Lab signals" class="m-0 flex list-none flex-wrap gap-1.5 p-0">
                                <li>
                                    <Badge variant="emerald">live</Badge>
                                </li>
                                <li>
                                    <Badge>estimation</Badge>
                                </li>
                                <li>
                                    <Badge>value curve</Badge>
                                </li>
                            </ul>
                        </div>
                    </li>
                )}
            </For>
        </ul>
    )
}
