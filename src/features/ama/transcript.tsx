import type { AmaAnswer } from "@features/ama/client"
import { createCopyFeedback } from "@pattern/create-copy-feedback"
import { EmptyRegister, EmptyRegisterNote, EmptyRegisterTitle } from "@pattern/register"
import { StackRow } from "@pattern/stack"
import { Anchor } from "@ui/anchor"
import { Button } from "@ui/button"
import { cx } from "@ui/cva.config"
import { XIcon } from "@ui/icon"
import { For, Match, Show, Switch, type VoidProps } from "solid-js"

export type AmaEntry =
    | { id: number; question: string; status: "loading" }
    | { id: number; question: string; status: "ready"; answer: AmaAnswer }
    | { id: number; question: string; status: "failed"; detail: string; hint?: string }

function pageSources(answer: AmaAnswer) {
    return answer.sources.filter((source) => source.kind === "page")
}

function hasNoteSource(answer: AmaAnswer): boolean {
    return answer.sources.some((source) => source.kind === "note")
}

function copyText(answer: AmaAnswer): string {
    const lines = pageSources(answer).map((source) => `- ${source.title} (${source.path})`)
    if (hasNoteSource(answer)) {
        lines.push("- from my notes")
    }

    return [answer.summary ?? "", "Sources:", ...lines].filter((part) => part.length > 0).join("\n")
}

function AmaCopyButton(props: VoidProps<{ answer: AmaAnswer }>) {
    const { copyLabel, copy } = createCopyFeedback()
    return (
        <Button
            variant="secondary"
            aria-label="Copy answer"
            onClick={() => {
                void copy(copyText(props.answer))
            }}
        >
            {copyLabel()}
        </Button>
    )
}

export function AmaTranscript(
    props: VoidProps<{
        entries: readonly AmaEntry[]
        onRetry: (id: number) => void
        onDismiss: (id: number) => void
    }>,
) {
    const busy = () => props.entries.some((amaEntry) => amaEntry.status === "loading")
    return (
        <div class="flex flex-col gap-2">
            <Show
                when={props.entries.length > 0}
                fallback={
                    <EmptyRegister>
                        <EmptyRegisterTitle>
                            Answers come only from published pages and list sources.
                        </EmptyRegisterTitle>
                        <EmptyRegisterNote>Start with a suggested question, or type your own.</EmptyRegisterNote>
                    </EmptyRegister>
                }
            >
                <For each={props.entries}>
                    {(amaEntry) => (
                        <StackRow size="default" data-ama-entry={amaEntry.id} tabindex={-1}>
                            <div class="flex items-start justify-between gap-4">
                                <p class="min-w-0 flex-1 font-mono text-sm wrap-break-word text-stone-900 dark:text-stone-100">
                                    <span aria-hidden="true" class="text-emerald-700 dark:text-emerald-400">
                                        {"$ "}
                                    </span>
                                    {amaEntry.question}
                                </p>
                                <div class={cx("shrink-0", amaEntry.status === "loading" && "invisible")}>
                                    <Button
                                        aria-label="Dismiss answer"
                                        onClick={() => {
                                            props.onDismiss(amaEntry.id)
                                        }}
                                    >
                                        <XIcon class="size-4" />
                                    </Button>
                                </div>
                            </div>
                            <Switch>
                                <Match when={amaEntry.status === "loading"}>
                                    <output class="mt-3 block font-mono text-xs text-stone-600 dark:text-stone-400">
                                        Reading published pages...
                                    </output>
                                </Match>
                                <Match when={amaEntry.status === "ready" ? amaEntry : undefined}>
                                    {(ready) => (
                                        <>
                                            <Show when={ready().answer.summary}>
                                                {(summary) => (
                                                    <p class="mt-3 max-w-prose font-sans text-base/[1.8] wrap-break-word text-stone-600 dark:text-stone-400">
                                                        {summary()}
                                                    </p>
                                                )}
                                            </Show>
                                            <Show when={ready().answer.sources.length > 0}>
                                                <ul class="mt-4 flex flex-col gap-3">
                                                    <For each={pageSources(ready().answer)}>
                                                        {(source) => (
                                                            <li class="min-w-0">
                                                                <Anchor href={source.path} variant="muted" size="sm">
                                                                    {source.title}
                                                                </Anchor>
                                                            </li>
                                                        )}
                                                    </For>
                                                    <Show when={hasNoteSource(ready().answer)}>
                                                        <li class="min-w-0">
                                                            <span class="font-mono text-sm text-stone-600 dark:text-stone-400">
                                                                from my notes
                                                            </span>
                                                        </li>
                                                    </Show>
                                                </ul>
                                            </Show>
                                        </>
                                    )}
                                </Match>
                                <Match when={amaEntry.status === "failed" ? amaEntry : undefined}>
                                    {(failed) => (
                                        <>
                                            <p class="mt-3 font-mono text-sm text-stone-700 dark:text-stone-300">
                                                {failed().detail}
                                            </p>
                                            <Show when={failed().hint}>
                                                {(hint) => (
                                                    <p class="mt-2 font-mono text-xs text-stone-600 dark:text-stone-400">
                                                        {hint()}
                                                    </p>
                                                )}
                                            </Show>
                                        </>
                                    )}
                                </Match>
                            </Switch>
                            <Show when={amaEntry.status !== "loading"}>
                                <div class="mt-4 flex items-center justify-end gap-4">
                                    <Show when={!busy()}>
                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                props.onRetry(amaEntry.id)
                                            }}
                                        >
                                            retry
                                        </Button>
                                    </Show>
                                    <Show when={amaEntry.status === "ready" ? amaEntry : undefined}>
                                        {(ready) => <AmaCopyButton answer={ready().answer} />}
                                    </Show>
                                </div>
                            </Show>
                        </StackRow>
                    )}
                </For>
            </Show>
        </div>
    )
}
