import { ASK_QUESTION_MAX_CHARS } from "@core/ask/errors"
import { askSite, AmaError, type AmaFailure } from "@features/ama/client"
import { AMA_QUESTIONS } from "@features/ama/questions"
import { AmaTopics } from "@features/ama/topics"
import { AmaTranscript, type AmaEntry } from "@features/ama/transcript"
import { DisclosureRow, DisclosureRowBody, DisclosureRowSummary } from "@pattern/disclosure-row"
import { PanelLabel } from "@pattern/panel"
import { RegisterWithRail, RegisterWithRailMain, RegisterWithRailRail } from "@pattern/register"
import { DocumentSection, SectionHeading } from "@pattern/section"
import { createMediaQuery } from "@solid-primitives/media"
import { useSearchParams } from "@solidjs/router"
import { announce, createInputHistory, inputHints } from "@ui-sdk/core"
import { clamp } from "@ui-sdk/core/number"
import { Button } from "@ui/button"
import { Input, InputPrompt } from "@ui/input"
import { Show, createEffect, createMemo, createSignal } from "solid-js"

function canAsk(question: string, busy: boolean): boolean {
    return !busy && question.length > 0 && question.length <= ASK_QUESTION_MAX_CHARS
}

function toFailure(error: unknown): AmaFailure {
    if (error instanceof AmaError) {
        return error.failure
    }

    return { detail: "The answer did not arrive. Try again." }
}

function replaceEntry(current: readonly AmaEntry[], entry: AmaEntry): AmaEntry[] {
    return current.map((candidate) => (candidate.id === entry.id ? entry : candidate))
}

function focusEntry(id: number): void {
    requestAnimationFrame(() => {
        const target = document.querySelector(`[data-ama-entry="${id}"]`)
        if (target instanceof HTMLElement) {
            target.focus({ preventScroll: true })
        }
    })
}

function initialQuestion(params: { q?: string | string[] }): string | undefined {
    const rawQuestion = Array.isArray(params.q) ? params.q[0] : params.q
    if (rawQuestion === undefined || rawQuestion.trim().length === 0) {
        return undefined
    }

    return rawQuestion
}

export function AmaInterface() {
    const [searchParams, setSearchParams] = useSearchParams<{ q?: string }>()
    const [input, setInput] = createSignal("")
    const [entries, setEntries] = createSignal<AmaEntry[]>([])
    const [askedFromUrl, setAskedFromUrl] = createSignal<string | undefined>(undefined)
    const controllers = new Map<number, AbortController>()
    let nextId = 1
    const busy = createMemo(() => entries().some((amaEntry) => amaEntry.status === "loading"))
    const prefersReducedMotion = createMediaQuery("(prefers-reduced-motion: reduce)")
    const messageHints = inputHints("message", { enter: "send" })
    const inputHistory = createInputHistory({
        entries: () => entries().map((entry) => entry.question),
        read: input,
        write: (value) => {
            setInput(value)
        },
    })
    let inputElement!: HTMLInputElement
    function submitTopic(question: string): void {
        void submit(question)
    }

    function revealEntry(id: number): void {
        requestAnimationFrame(() => {
            const target = document.querySelector(`[data-ama-entry="${id}"]`)
            if (!(target instanceof HTMLElement)) {
                return
            }
            target.focus({ preventScroll: true })
            const rect = target.getBoundingClientRect()
            if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
                return
            }
            target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" })
        })
    }

    async function runAsk(id: number, question: string, scroll: boolean): Promise<void> {
        const controller = new AbortController()
        controllers.set(id, controller)
        try {
            const answer = await askSite(question, controller.signal)
            setEntries((current) => replaceEntry(current, { id, question, status: "ready", answer }))
            announce("Answer ready")
        } catch (error) {
            if (controller.signal.aborted) {
                return
            }
            const failure = toFailure(error)
            setEntries((current) =>
                replaceEntry(current, { id, question, status: "failed", detail: failure.detail, hint: failure.hint }),
            )
            announce("Answer failed", { priority: "assertive" })
        } finally {
            controllers.delete(id)
            if (!controller.signal.aborted && scroll) {
                revealEntry(id)
            }
        }
    }

    function nextEntryId(): number {
        nextId += 1

        return nextId - 1
    }

    async function submit(raw: string, scroll = true): Promise<void> {
        const question = raw.trim()
        if (!canAsk(question, busy())) {
            return
        }
        const id = nextEntryId()
        setEntries((current) => [...current, { id, question, status: "loading" }])
        setInput("")
        inputHistory.reset()
        setAskedFromUrl(question)
        setSearchParams({ q: question }, { replace: true })
        await runAsk(id, question, scroll)
    }

    function askFromUrl(question: string): void {
        if (question.length > ASK_QUESTION_MAX_CHARS) {
            const id = nextEntryId()
            setEntries((current) => [
                ...current,
                {
                    id,
                    question,
                    status: "failed",
                    detail: `That question runs past ${ASK_QUESTION_MAX_CHARS} characters.`,
                    hint: "Shorten it and ask again.",
                },
            ])

            return
        }
        void submit(question, false)
    }

    function retry(id: number): void {
        if (busy()) {
            return
        }
        const amaEntry = entries().find((candidate) => candidate.id === id)
        if (amaEntry === undefined || amaEntry.status === "loading") {
            return
        }
        setEntries((current) => replaceEntry(current, { id, question: amaEntry.question, status: "loading" }))
        setAskedFromUrl(amaEntry.question)
        setSearchParams({ q: amaEntry.question }, { replace: true })
        void runAsk(id, amaEntry.question, true)
    }

    function dismiss(id: number): void {
        controllers.get(id)?.abort()
        controllers.delete(id)
        const at = entries().findIndex((candidate) => candidate.id === id)
        const next = entries().filter((candidate) => candidate.id !== id)
        setEntries(next)
        const last = next[next.length - 1]
        setAskedFromUrl(last?.question)
        setSearchParams({ q: last?.question }, { replace: true })
        const neighbor = next[clamp(at, 0, next.length - 1)]
        announce("Answer dismissed")
        requestAnimationFrame(() => {
            if (neighbor === undefined) {
                inputElement.focus()

                return
            }
            focusEntry(neighbor.id)
        })
    }

    function clear(): void {
        for (const controller of controllers.values()) {
            controller.abort()
        }
        controllers.clear()
        setEntries([])
        setSearchParams({ q: undefined }, { replace: true })
        announce("Transcript cleared")
        requestAnimationFrame(() => {
            inputElement.focus()
        })
    }

    createEffect(
        () => ({
            current: initialQuestion(searchParams),
            asked: askedFromUrl(),
            isBusy: busy(),
        }),
        ({ current, asked, isBusy }) => {
            if (current === undefined || current === asked) {
                return
            }
            setAskedFromUrl(current)
            if (isBusy) {
                return
            }
            setInput(current)
            askFromUrl(current)
        },
    )

    return (
        <RegisterWithRail>
            <RegisterWithRailMain>
                <div class="flex flex-col gap-10">
                    <DocumentSection aria-labelledby="ama-answers-heading" aria-busy={busy() ? "true" : undefined}>
                        <div class="mb-4 flex items-center justify-between">
                            <SectionHeading id="ama-answers-heading" class="mb-0">
                                answers
                            </SectionHeading>
                            <Show when={entries().length > 0}>
                                <Button class="shrink-0" onClick={clear}>
                                    clear
                                </Button>
                            </Show>
                        </div>
                        <AmaTranscript entries={entries()} onRetry={retry} onDismiss={dismiss} />
                    </DocumentSection>
                    <div class="lg:hidden">
                        <DisclosureRow>
                            <DisclosureRowSummary>
                                <span class="group-open:hidden">+ questions</span>
                                <span class="hidden group-open:inline">− questions</span>
                            </DisclosureRowSummary>
                            <DisclosureRowBody>
                                <AmaTopics busy={busy()} onSelect={submitTopic} />
                            </DisclosureRowBody>
                        </DisclosureRow>
                    </div>
                    <DocumentSection aria-labelledby="ama-question-heading">
                        <SectionHeading id="ama-question-heading">question</SectionHeading>
                        <search
                            aria-label="Ask the site"
                            class="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
                        >
                            <form
                                class="contents"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    void submit(input())
                                }}
                            >
                                <Input
                                    ref={inputElement}
                                    value={input()}
                                    onInput={(event) => {
                                        setInput(event.currentTarget.value)
                                    }}
                                    onKeyDown={(event) => {
                                        inputHistory.keydown(event)
                                    }}
                                    placeholder={AMA_QUESTIONS[0]}
                                    aria-label="Your question"
                                    autocomplete={messageHints.autoComplete}
                                    autocapitalize={messageHints.autoCapitalize}
                                    autocorrect={messageHints.autoCorrect}
                                    spellcheck={messageHints.spellCheck !== "false"}
                                    required
                                    enterkeyhint={messageHints.enterKeyHint}
                                    maxlength={ASK_QUESTION_MAX_CHARS}
                                >
                                    <InputPrompt />
                                </Input>
                                <div class="flex items-center justify-end gap-1 sm:shrink-0">
                                    <Show
                                        when={!busy()}
                                        fallback={
                                            <span class="hit-area-x-2 hit-area-y-3.5 shrink-0 font-mono text-xs text-stone-500 dark:text-stone-400">
                                                asking...
                                            </span>
                                        }
                                    >
                                        <button
                                            type="submit"
                                            class="hit-area-x-2 hit-area-y-3.5 shrink-0 font-mono text-xs text-emerald-800 transition-[color,background-color,border-color,scale] duration-150 ease-out-quart hover:text-emerald-700 active:scale-97 dark:text-emerald-400 dark:hover:text-emerald-300"
                                        >
                                            ask
                                        </button>
                                    </Show>
                                </div>
                            </form>
                        </search>
                    </DocumentSection>
                </div>
            </RegisterWithRailMain>
            <RegisterWithRailRail labelledby="ama-questions-label">
                <div>
                    <PanelLabel id="ama-questions-label">questions</PanelLabel>
                    <AmaTopics busy={busy()} onSelect={submitTopic} />
                </div>
            </RegisterWithRailRail>
        </RegisterWithRail>
    )
}
