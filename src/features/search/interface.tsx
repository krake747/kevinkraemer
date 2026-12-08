import { MIN_QUERY_LENGTH, PAGEFIND_DEBOUNCE_MS, SEARCH_PLACEHOLDER } from "@core/search/pagefind"
import { SearchIntro } from "@features/search/intro"
import { SearchOutcomeView } from "@features/search/outcome-view"
import { SearchSkeleton } from "@features/search/skeleton"
import { createPagefindSearch } from "@pattern/create-pagefind-search"
import { createUrlQuery } from "@pattern/create-url-query"
import { useIsCoarsePointer } from "@pattern/pointer-kind"
import { EmptyRegisterNote, EmptyRegisterTitle, RegisterFailed, RegisterFailedRetry } from "@pattern/register"
import { inputHints, isComposing } from "@ui-sdk/core"
import { Button } from "@ui/button"
import { cx } from "@ui/cva.config"
import { Input, InputPrompt } from "@ui/input"
import { Errored, Loading, Show, createMemo, latest } from "solid-js"

export function SearchInterface() {
    const urlQuery = createUrlQuery({ waitMs: PAGEFIND_DEBOUNCE_MS })
    const committedQuery = createMemo(() => urlQuery.query()?.trim() ?? "")
    const { outcome, total, isLoading: isStale } = createPagefindSearch(committedQuery, 10)
    const isCoarsePointer = useIsCoarsePointer()
    const searchHints = inputHints("search")
    let input!: HTMLInputElement

    const resetQuery = () => {
        urlQuery.clear()
        input.focus()
    }

    return (
        <div class="flex flex-col gap-6">
            <search aria-label="Site search" class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                <form
                    class="contents"
                    onSubmit={(event) => {
                        event.preventDefault()
                    }}
                >
                    <Input
                        ref={input}
                        type="search"
                        value={latest(urlQuery.input)}
                        onInput={(event) => {
                            if (isComposing(event)) {
                                return
                            }
                            urlQuery.update(event.currentTarget.value)
                        }}
                        onCompositionEnd={(event) => {
                            urlQuery.update(event.currentTarget.value)
                        }}
                        placeholder={SEARCH_PLACEHOLDER}
                        aria-label="Search site"
                        autocomplete={searchHints.autoComplete}
                        autocapitalize={searchHints.autoCapitalize}
                        spellcheck={searchHints.spellCheck !== "false"}
                        enterkeyhint={searchHints.enterKeyHint}
                        inputmode={searchHints.inputMode}
                        autofocus={!isCoarsePointer()}
                    >
                        <InputPrompt />
                    </Input>
                    <div class="flex items-center justify-end gap-3 sm:contents">
                        <Loading fallback={null}>
                            <Show when={total() !== null}>
                                <output
                                    aria-live="polite"
                                    class="min-w-14 shrink-0 text-right font-mono text-xs whitespace-nowrap text-stone-600 tabular-nums dark:text-stone-400"
                                >
                                    {total()} {total() === 1 ? "hit" : "hits"}
                                </output>
                            </Show>
                        </Loading>
                        <Show when={latest(urlQuery.input).length > 0}>
                            <Button class="shrink-0" onClick={resetQuery}>
                                clear
                            </Button>
                        </Show>
                    </div>
                </form>
            </search>
            <Show when={committedQuery().length >= MIN_QUERY_LENGTH} fallback={<SearchIntro />}>
                <Errored
                    fallback={(error, retry) => (
                        <RegisterFailed>
                            <EmptyRegisterTitle>Search failed.</EmptyRegisterTitle>
                            <EmptyRegisterNote>{String(error())}</EmptyRegisterNote>
                            <RegisterFailedRetry onRetry={retry}>retry</RegisterFailedRetry>
                        </RegisterFailed>
                    )}
                >
                    <Loading fallback={<SearchSkeleton />}>
                        <div
                            aria-busy={isStale() ? "true" : "false"}
                            class={cx("transition-opacity duration-150", isStale() && "opacity-60")}
                        >
                            <SearchOutcomeView outcome={outcome()} query={committedQuery()} onClear={resetQuery} />
                        </div>
                    </Loading>
                </Errored>
            </Show>
        </div>
    )
}
