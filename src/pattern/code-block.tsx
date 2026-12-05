import { createCopyFeedback } from "@pattern/create-copy-feedback"
import type { ComponentProps } from "@solidjs/web"
import { Toggle } from "@ui-sdk/solid/toggle"
import { cx } from "@ui/cva.config"
import { For, Show, createSignal, omit, onSettled } from "solid-js"

type CodeBlockProps = ComponentProps<"div"> & {
    title?: string
    lineNumbers?: boolean
    defaultWrap?: boolean
    contentClass?: string
    children: string
}

export function CodeBlock(props: CodeBlockProps) {
    const rest = omit(props, "title", "lineNumbers", "defaultWrap", "contentClass", "class", "children")
    const { copyLabel, copy } = createCopyFeedback()
    const [isCopySupported, setIsCopySupported] = createSignal(true)
    const [wrap, setWrap] = createSignal(props.defaultWrap ?? false)

    onSettled(() => {
        setIsCopySupported(navigator.clipboard !== undefined && "writeText" in navigator.clipboard)
    })

    const lines = () => props.children.replace(/\n$/, "").split("\n")

    const copyCodeToClipboard = () => {
        void copy(props.children)
    }

    const actions = (floating: boolean) => (
        <Show when={isCopySupported()}>
            <div class={cx("flex items-center gap-1", floating && "absolute top-2 right-2")}>
                <Toggle
                    pressed={wrap()}
                    onPressedChange={setWrap}
                    aria-label="Wrap lines"
                    class={cx(
                        "hit-area-x-2 hit-area-y-2 border border-kk-line bg-kk-tint px-2 py-1 text-center font-mono text-xs text-stone-600 transition-[opacity,scale] duration-150 ease-out-quart active:scale-97 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100",
                    )}
                >
                    wrap
                </Toggle>
                <button
                    type="button"
                    data-copy-code
                    aria-label="Copy code snippet"
                    class={cx(
                        "hit-area-x-2 hit-area-y-2 min-w-16 border border-kk-line bg-kk-tint px-2 py-1 text-center font-mono text-xs text-stone-600 transition-[opacity,scale] duration-150 ease-out-quart active:scale-97 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100",
                    )}
                    onClick={copyCodeToClipboard}
                >
                    <Show when={copyLabel() !== "copy"} fallback={copyLabel()}>
                        <span class="animate-confirm-in">{copyLabel()}</span>
                    </Show>
                </button>
            </div>
        </Show>
    )

    return (
        <div {...rest} data-codeblock class={cx("relative border border-kk-line bg-kk-panel", props.class)}>
            <Show when={props.title} fallback={actions(true)}>
                <div class="flex items-center justify-between gap-4 border-b border-kk-line px-4 py-2">
                    <span class="min-w-0 flex-1 truncate font-mono text-xs text-stone-600 dark:text-stone-400">
                        {props.title}
                    </span>
                    {actions(false)}
                </div>
            </Show>
            <pre
                dir="ltr"
                // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable code region must take focus so keyboards can scroll it
                tabindex={0}
                class={cx(
                    "kk-scrollbar p-4 font-mono text-sm text-stone-900 dark:text-stone-200",
                    wrap() ? "whitespace-pre-wrap wrap-break-word" : "overflow-x-auto whitespace-pre",
                    !props.title && "pr-32",
                    props.contentClass,
                )}
            >
                <code class="block">
                    <Show when={props.lineNumbers} fallback={props.children}>
                        <For each={lines()}>
                            {(line, index) => (
                                <span class="flex">
                                    <span
                                        aria-hidden="true"
                                        class="min-w-8 shrink-0 pr-4 text-right text-stone-400 select-none dark:text-stone-500"
                                    >
                                        {index() + 1}
                                    </span>
                                    <span class="min-w-0 flex-1">{line.length > 0 ? line : " "}</span>
                                </span>
                            )}
                        </For>
                    </Show>
                </code>
            </pre>
            {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex */}
        </div>
    )
}
