import type { LogEntry } from "@core/content/model"
import { LogEntryPanel } from "@features/log/entry-panel"
import { LogFilterDisclosure } from "@features/log/filter-disclosure"
import { LogFilterEmpty } from "@features/log/filter-empty"
import { LogFilterProvider, useLogFilter } from "@features/log/filter-provider"
import { LogFilterRail } from "@features/log/filter-rail"
import { LogFilterSearch } from "@features/log/filter-search"
import { LogFilterTags } from "@features/log/filter-tags"
import { RegisterWithRail, RegisterWithRailMain, RegisterWithRailRail } from "@pattern/register"
import { Stack } from "@pattern/stack"
import { For, type VoidProps } from "solid-js"

function LogFilterList() {
    const { state } = useLogFilter()
    const query = () => state.query() ?? ""

    return (
        <Stack
            ref={(element) => {
                element.setAttribute("data-settled", "")
            }}
            aria-live="polite"
            aria-label="Log entries"
            class="animate-fade-up"
        >
            <For each={state.visibleEntries()} keyed={(logEntry) => logEntry.id}>
                {(logEntry) => (
                    <div class="filter-enter">
                        <LogEntryPanel logEntry={logEntry()} query={query()} />
                    </div>
                )}
            </For>
        </Stack>
    )
}

export function LogFilter(props: VoidProps<{ entries: LogEntry[] }>) {
    return (
        <LogFilterProvider entries={props.entries}>
            <RegisterWithRail>
                <RegisterWithRailMain>
                    <search aria-label="Filter logs" class="flex min-w-0 flex-col gap-6">
                        <LogFilterSearch />
                        <LogFilterDisclosure>
                            <LogFilterTags />
                        </LogFilterDisclosure>
                    </search>
                    <LogFilterList />
                    <LogFilterEmpty />
                </RegisterWithRailMain>
                <RegisterWithRailRail labelledby="log-filter-label">
                    <LogFilterRail>
                        <LogFilterTags />
                    </LogFilterRail>
                </RegisterWithRailRail>
            </RegisterWithRail>
        </LogFilterProvider>
    )
}
