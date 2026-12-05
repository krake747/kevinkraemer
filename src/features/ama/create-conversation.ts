import { ASK_QUESTION_MAX_CHARS } from "@core/ask/errors"
import { askSite, AmaError, type AmaFailure } from "@features/ama/client"
import type { AmaEntry } from "@features/ama/transcript"
import { createMediaQuery } from "@solid-primitives/media"
import { useSearchParams } from "@solidjs/router"
import { announce, createInputHistory } from "@ui-sdk/core"
import { clamp } from "@ui-sdk/core/number"
import { createEffect, createMemo, createSignal } from "solid-js"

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

export function createAmaConversation() {
    const [searchParams, setSearchParams] = useSearchParams<{ q?: string }>()
    const [input, setInput] = createSignal("")
    const [entries, setEntries] = createSignal<AmaEntry[]>([])
    const [askedFromUrl, setAskedFromUrl] = createSignal<string | undefined>(undefined)
    const controllers = new Map<number, AbortController>()
    let nextId = 1
    const busy = createMemo(() => entries().some((amaEntry) => amaEntry.status === "loading"))
    const prefersReducedMotion = createMediaQuery("(prefers-reduced-motion: reduce)")
    const inputHistory = createInputHistory({
        entries: () => entries().map((entry) => entry.question),
        read: input,
        write: (value) => {
            setInput(value)
        },
    })
    let inputElement!: HTMLInputElement

    const submitTopic = (question: string) => {
        void submit(question)
    }

    const revealEntry = (id: number) => {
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

    const runAsk = async (id: number, question: string, scroll: boolean) => {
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

    const nextEntryId = () => {
        nextId += 1

        return nextId - 1
    }

    const submit = async (raw: string, scroll = true) => {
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

    const askFromUrl = (question: string) => {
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

    const retry = (id: number) => {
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

    const dismiss = (id: number) => {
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

    const clear = () => {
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

    return {
        state: { input, entries, busy },
        actions: {
            updateInput: setInput,
            submitCurrent: () => {
                void submit(input())
            },
            selectTopic: submitTopic,
            retry,
            dismiss,
            clear,
            handleKeyDown: (event: KeyboardEvent) => {
                inputHistory.keydown(event)
            },
            inputRef: (element: HTMLInputElement) => {
                inputElement = element
            },
        },
    }
}
