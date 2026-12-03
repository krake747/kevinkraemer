import { matchRanges, matchSegments } from "@ui-sdk/core/text-match"
import { For, Show, type VoidProps } from "solid-js"

export function MatchHighlight(
    props: VoidProps<{ text: string; query: string; mode?: "contains" | "startsWith" | "fuzzy" }>,
) {
    const segments = () => {
        const query = props.query.trim()
        if (query === "") {
            return null
        }
        const ranges = matchRanges(props.text, query, props.mode ?? "fuzzy")
        if (ranges.length === 0) {
            return null
        }
        return matchSegments(props.text, ranges)
    }

    return (
        <For each={segments()} fallback={props.text}>
            {(segment) => (
                <Show when={segment.match} fallback={segment.text}>
                    <mark class="rounded-[2px] bg-emerald-500/25 text-inherit">{segment.text}</mark>
                </Show>
            )}
        </For>
    )
}
