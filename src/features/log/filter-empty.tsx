import { useLogFilter } from "@features/log/filter-provider"
import { EmptyRegister, EmptyRegisterAction, EmptyRegisterNote, EmptyRegisterTitle } from "@pattern/register"
import { Button } from "@ui/button"
import { Match, Show, Switch, type VoidProps } from "solid-js"

type LogEmptyState = { kind: "empty" } | { kind: "no-match" }

export function LogFilterEmpty() {
    const { state, actions } = useLogFilter()

    return (
        <Show when={state.visibleEntries().length === 0}>
            <LogFilterEmptyView
                state={state.hasActiveFilters() ? { kind: "no-match" } : { kind: "empty" }}
                onClear={actions.clear}
            />
        </Show>
    )
}

export function LogFilterEmptyView(props: VoidProps<{ state: LogEmptyState; onClear: () => void }>) {
    return (
        <EmptyRegister announce="polite">
            <Switch>
                <Match when={props.state.kind === "empty"}>
                    <EmptyRegisterTitle>No log entries yet.</EmptyRegisterTitle>
                    <EmptyRegisterNote>Coming soon.</EmptyRegisterNote>
                </Match>
                <Match when={props.state.kind === "no-match"}>
                    <EmptyRegisterTitle>No log entries match the selected filters.</EmptyRegisterTitle>
                    <EmptyRegisterAction>
                        <Button onClick={props.onClear}>clear filters</Button>
                    </EmptyRegisterAction>
                </Match>
            </Switch>
        </EmptyRegister>
    )
}
