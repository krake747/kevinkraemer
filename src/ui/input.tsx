import type { ComponentProps } from "@solidjs/web"
import { inputHints } from "@ui-sdk/core"
import { cx } from "@ui/cva.config"
import { merge, omit } from "solid-js"

const searchHints = inputHints("search")

export function searchInputHints() {
    return {
        autocomplete: searchHints.autoComplete,
        autocapitalize: searchHints.autoCapitalize,
        spellcheck: searchHints.spellCheck !== "false",
        enterkeyhint: searchHints.enterKeyHint,
        inputmode: searchHints.inputMode,
    }
}

export function Input(props: ComponentProps<"input">) {
    const rest = omit(props, "class", "children", "ref")
    const inputProps = merge(() => (props.type === "search" ? searchInputHints() : undefined), rest)

    return (
        <label class="flex min-w-0 flex-1 items-center gap-2 border border-stone-300/60 bg-kk-panel pr-4 pl-3 transition-colors focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:border-stone-700/60">
            {props.children}
            <input
                {...inputProps}
                ref={props.ref}
                class={cx(
                    "min-w-0 flex-1 bg-transparent py-2.5 font-mono text-base text-stone-900 outline-none placeholder:text-stone-600 pointer-fine:text-sm dark:text-stone-100 dark:placeholder:text-stone-400",
                    props.class,
                )}
            />
        </label>
    )
}

export function InputPrompt() {
    return (
        <span aria-hidden="true" class="font-mono text-sm text-emerald-700 dark:text-emerald-400">
            $
        </span>
    )
}
