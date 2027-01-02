import { useLogFilter } from "@features/log/filter-provider"
import { isComposing } from "@ui-sdk/core"
import { Button } from "@ui/button"
import { Input, InputPrompt } from "@ui/input"
import { Show } from "solid-js"

export function LogFilterSearch() {
    const { state, actions } = useLogFilter()

    return (
        <div class="flex items-stretch gap-3">
            <Input
                type="search"
                placeholder="Search logs…"
                value={state.input()}
                onInput={(event) => {
                    if (isComposing(event)) {
                        return
                    }
                    actions.updateQuery(event.currentTarget.value)
                }}
                onCompositionEnd={(event) => {
                    actions.updateQuery(event.currentTarget.value)
                }}
                aria-label="Search logs"
            >
                <InputPrompt />
            </Input>
            <Show when={state.hasActiveFilters()}>
                <Button variant="secondary" class="shrink-0" onClick={actions.clear}>
                    clear
                </Button>
            </Show>
        </div>
    )
}
