import type { SearchHit } from "@core/search/pagefind"
import { MatchHighlight } from "@pattern/match-highlight"
import { RegisterRow, RegisterRowDescription, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import { Stack } from "@pattern/stack"
import { For, type VoidProps } from "solid-js"

export function SearchResults(props: VoidProps<{ hits: SearchHit[]; query: string }>) {
    return (
        <Stack render={(renderProps) => <ul {...renderProps} />}>
            <For each={props.hits} keyed={(hit) => hit.href}>
                {(hit) => (
                    <RegisterRow render={(renderProps) => <li {...renderProps} />} href={hit().href}>
                        <RegisterRowTitle>
                            <MatchHighlight text={hit().title} query={props.query} />
                        </RegisterRowTitle>
                        <RegisterRowDescription lines={2}>
                            <MatchHighlight text={hit().excerpt} query={props.query} mode="contains" />
                        </RegisterRowDescription>
                        <RegisterRowMeta>
                            <span>{hit().href}</span>
                        </RegisterRowMeta>
                    </RegisterRow>
                )}
            </For>
        </Stack>
    )
}
