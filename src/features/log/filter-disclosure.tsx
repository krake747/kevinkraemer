import { useLogFilter } from "@features/log/filter-provider"
import { DisclosureRow, DisclosureRowBody, DisclosureRowTrigger } from "@pattern/disclosure-row"
import { Show, type ParentProps } from "solid-js"

export function LogFilterDisclosure(props: ParentProps) {
    const { state } = useLogFilter()

    return (
        <Show when={state.tags().length > 0}>
            <DisclosureRow>
                <DisclosureRowTrigger>
                    <span class="group-data-open:hidden">+ filter by tag</span>
                    <span class="hidden group-data-open:inline">− filter by tag</span>
                    <span class="text-stone-600 tabular-nums dark:text-stone-400">
                        {" "}
                        · {state.counts().shown}/{state.counts().total}
                    </span>
                </DisclosureRowTrigger>
                <DisclosureRowBody>{props.children}</DisclosureRowBody>
            </DisclosureRow>
        </Show>
    )
}
