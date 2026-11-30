import type { LogEntry } from "@core/content/model"
import { formatDateShort } from "@core/time/date"
import { RegisterRow, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import { SectionHeading } from "@pattern/section"
import { Stack } from "@pattern/stack"
import { For, Show, type VoidProps } from "solid-js"

export function LogRelated(props: VoidProps<{ entries: LogEntry[] }>) {
    return (
        <Show when={props.entries.length > 0}>
            <div class="mt-10">
                <SectionHeading id="log-related-heading">related</SectionHeading>
                <Stack>
                    <For each={props.entries}>
                        {(logEntry) => (
                            <RegisterRow href={`/logs/${logEntry.id}`}>
                                <RegisterRowTitle>{logEntry.title}</RegisterRowTitle>
                                <RegisterRowMeta>
                                    <span>{formatDateShort(logEntry.date)}</span>
                                </RegisterRowMeta>
                            </RegisterRow>
                        )}
                    </For>
                </Stack>
            </div>
        </Show>
    )
}
