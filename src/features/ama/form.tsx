import { ASK_QUESTION_MAX_CHARS } from "@core/ask/errors"
import { AMA_QUESTIONS } from "@features/ama/questions"
import { inputHints } from "@ui-sdk/core"
import { Button } from "@ui/button"
import { Input, InputPrompt } from "@ui/input"
import { Show, type VoidProps } from "solid-js"

export function AmaForm(
    props: VoidProps<{
        input: string
        busy: boolean
        onInput: (value: string) => void
        onKeyDown: (event: KeyboardEvent) => void
        onSubmit: () => void
        inputRef: (element: HTMLInputElement) => void
    }>,
) {
    const messageHints = inputHints("message", { enter: "send" })

    return (
        <search aria-label="Ask the site" class="flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-3">
            <form
                class="contents"
                onSubmit={(event) => {
                    event.preventDefault()
                    props.onSubmit()
                }}
            >
                <Input
                    ref={props.inputRef}
                    type="search"
                    value={props.input}
                    onInput={(event) => {
                        props.onInput(event.currentTarget.value)
                    }}
                    onKeyDown={(event) => {
                        props.onKeyDown(event)
                    }}
                    placeholder={AMA_QUESTIONS[0]}
                    aria-label="Your question"
                    autocomplete={messageHints.autoComplete}
                    autocapitalize={messageHints.autoCapitalize}
                    autocorrect={messageHints.autoCorrect}
                    spellcheck={messageHints.spellCheck !== "false"}
                    required
                    enterkeyhint={messageHints.enterKeyHint}
                    inputmode={messageHints.inputMode}
                    maxlength={ASK_QUESTION_MAX_CHARS}
                >
                    <InputPrompt />
                </Input>
                <div class="flex items-stretch justify-end gap-1 sm:shrink-0">
                    <Show
                        when={!props.busy}
                        fallback={
                            <span class="hit-area-x-2 hit-area-y-3.5 shrink-0 font-mono text-xs text-stone-600 dark:text-stone-400">
                                <span aria-live="polite">asking...</span>
                            </span>
                        }
                    >
                        <Button variant="primary" type="submit">
                            ask
                        </Button>
                    </Show>
                </div>
            </form>
        </search>
    )
}
