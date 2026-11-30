import type { LogEntry } from "@core/content/model"
import { RegisterRowTitle } from "@pattern/register"
import { ArrowLeftIcon, ArrowRightIcon } from "@ui/icon"
import { Show, type VoidProps } from "solid-js"

export function LogPager(props: VoidProps<{ older?: LogEntry; newer?: LogEntry }>) {
    return (
        <div class="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <Show when={props.older}>
                {(olderEntry) => (
                    <a
                        href={`/logs/${olderEntry().id}`}
                        class="group hit-area-y-2 flex w-full min-w-0 flex-col items-start gap-1"
                    >
                        <span class="inline-flex items-center gap-1 font-mono text-xs text-stone-600 dark:text-stone-400">
                            <ArrowLeftIcon class="size-3.5 shrink-0" /> Older
                        </span>
                        <RegisterRowTitle class="max-w-full" title={olderEntry().title}>
                            {olderEntry().title}
                        </RegisterRowTitle>
                    </a>
                )}
            </Show>
            <Show when={props.newer}>
                {(newerEntry) => (
                    <a
                        href={`/logs/${newerEntry().id}`}
                        class="group hit-area-y-2 order-first flex w-full min-w-0 flex-col items-end gap-1 text-right sm:order-none sm:col-start-2"
                    >
                        <span class="inline-flex items-center gap-1 font-mono text-xs text-stone-600 dark:text-stone-400">
                            Newer <ArrowRightIcon class="size-3.5 shrink-0" />
                        </span>
                        <RegisterRowTitle class="max-w-full" title={newerEntry().title}>
                            {newerEntry().title}
                        </RegisterRowTitle>
                    </a>
                )}
            </Show>
        </div>
    )
}
