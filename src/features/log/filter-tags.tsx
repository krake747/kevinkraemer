import { useLogFilter } from "@features/log/filter-provider"
import { Toggle } from "@ui/toggle"
import { For } from "solid-js"

export function LogFilterTags() {
    const { state, actions } = useLogFilter()

    return (
        <div class="flex flex-wrap items-center gap-1.5">
            <For each={state.tags()}>
                {(tag) => (
                    <Toggle pressed={state.selectedTags().includes(tag)} onClick={() => actions.toggleTag(tag)}>
                        #{tag}
                    </Toggle>
                )}
            </For>
        </div>
    )
}
