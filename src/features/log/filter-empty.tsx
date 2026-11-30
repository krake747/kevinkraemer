import { useLogFilter } from "@features/log/filter-provider"
import { EmptyRegister, EmptyRegisterAction, EmptyRegisterNote, EmptyRegisterTitle } from "@pattern/register"
import { Button } from "@ui/button"
import { Show, type VoidProps } from "solid-js"

export function LogFilterEmpty() {
    const { state, actions } = useLogFilter()

    return (
        <Show when={state.visibleEntries().length === 0}>
            <LogFilterEmptyView dirty={state.hasActiveFilters()} onClear={actions.clear} />
        </Show>
    )
}

export function LogFilterEmptyView(props: VoidProps<{ dirty: boolean; onClear: () => void }>) {
    return (
        <EmptyRegister announce="polite">
            <EmptyRegisterTitle>
                <Show when={props.dirty} fallback="No log entries yet.">
                    No log entries match the selected filters.
                </Show>
            </EmptyRegisterTitle>
            <Show when={!props.dirty}>
                <EmptyRegisterNote>Coming soon.</EmptyRegisterNote>
            </Show>
            <Show when={props.dirty}>
                <EmptyRegisterAction>
                    <Button intent="link" onClick={props.onClear}>
                        clear filters
                    </Button>
                </EmptyRegisterAction>
            </Show>
        </EmptyRegister>
    )
}
