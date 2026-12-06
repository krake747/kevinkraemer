import { createCopyFeedback } from "@pattern/create-copy-feedback"
import type { ComponentProps } from "@solidjs/web"
import { Toggle } from "@ui-sdk/solid/toggle"
import { cva, cx } from "@ui/cva.config"
import {
    For,
    Show,
    createContext,
    createEffect,
    createSignal,
    omit,
    onCleanup,
    onSettled,
    useContext,
    type Accessor,
    type Setter,
} from "solid-js"

type CodeBlockContextValue = ReturnType<typeof createCopyFeedback> & {
    isCopySupported: Accessor<boolean>
    wrap: Accessor<boolean>
    setWrap: Setter<boolean>
    code: Accessor<string>
    setCode: Setter<string>
    hasTitle: Accessor<boolean>
    setHasTitle: Setter<boolean>
}

const CodeBlockContext = createContext<CodeBlockContextValue>(undefined, { name: "CodeBlock" })

function useCodeBlock() {
    const codeBlock = useContext(CodeBlockContext)
    if (codeBlock === undefined) {
        throw new Error("CodeBlock parts must render inside CodeBlock")
    }

    return codeBlock
}

export function CodeBlock(props: ComponentProps<"div">) {
    const rest = omit(props, "class", "children")
    const copyState = createCopyFeedback()
    const [isCopySupported, setIsCopySupported] = createSignal(true)
    const [wrap, setWrap] = createSignal(false, { ownedWrite: true })
    const [code, setCode] = createSignal("")
    const [hasTitle, setHasTitle] = createSignal(false, { ownedWrite: true })

    onSettled(() => {
        setIsCopySupported(navigator.clipboard !== undefined && "writeText" in navigator.clipboard)
    })

    const value: CodeBlockContextValue = {
        copyLabel: copyState.copyLabel,
        copy: copyState.copy,
        isCopySupported,
        wrap,
        setWrap,
        code,
        setCode,
        hasTitle,
        setHasTitle,
    }

    return (
        <CodeBlockContext value={value}>
            <div {...rest} data-codeblock class={cx("relative border border-kk-line bg-kk-panel", props.class)}>
                {props.children}
            </div>
        </CodeBlockContext>
    )
}

function CodeBlockActions(props: { floating: boolean }) {
    const codeBlock = useCodeBlock()
    const copyCodeToClipboard = () => {
        void codeBlock.copy(codeBlock.code())
    }
    return (
        <Show when={codeBlock.isCopySupported()}>
            <div class={cx("flex items-center gap-1", props.floating && "absolute top-2 right-2")}>
                <Toggle
                    pressed={codeBlock.wrap()}
                    onPressedChange={codeBlock.setWrap}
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
                    <Show when={codeBlock.copyLabel() !== "copy"} fallback={codeBlock.copyLabel()}>
                        <span class="animate-confirm-in">{codeBlock.copyLabel()}</span>
                    </Show>
                </button>
            </div>
        </Show>
    )
}

export function CodeBlockTitle(props: ComponentProps<"div">) {
    const rest = omit(props, "class", "children")
    const codeBlock = useCodeBlock()
    codeBlock.setHasTitle(true)

    onCleanup(() => {
        codeBlock.setHasTitle(false)
    })

    return (
        <div
            {...rest}
            class={cx("flex items-center justify-between gap-4 border-b border-kk-line px-4 py-2", props.class)}
        >
            <span class="min-w-0 flex-1 truncate font-mono text-xs text-stone-600 dark:text-stone-400">
                {props.children}
            </span>
            <CodeBlockActions floating={false} />
        </div>
    )
}

const codeBlockContent = cva({
    base: "kk-scrollbar p-4 font-mono text-sm text-stone-900 dark:text-stone-200",
    variants: {
        wrap: {
            true: "whitespace-pre-wrap wrap-break-word",
            false: "overflow-x-auto whitespace-pre",
        },
        titled: {
            true: "",
            false: "pr-32",
        },
    },
    defaultVariants: {
        wrap: false,
        titled: true,
    },
})

type CodeBlockContentProps = ComponentProps<"pre"> & {
    lineNumbers?: boolean
    defaultWrap?: boolean
    children: string
}

export function CodeBlockContent(props: CodeBlockContentProps) {
    const rest = omit(props, "class", "children", "lineNumbers", "defaultWrap")
    const codeBlock = useCodeBlock()
    const lines = () => props.children.replace(/\n$/, "").split("\n")

    createEffect(
        () => props.children,
        (current) => {
            codeBlock.setCode(current)
        },
    )

    codeBlock.setWrap(props.defaultWrap ?? false)

    return (
        <>
            <Show when={!codeBlock.hasTitle()}>
                <CodeBlockActions floating={true} />
            </Show>
            <pre
                {...rest}
                dir="ltr"
                // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable code region must take focus so keyboards can scroll it
                tabindex={0}
                class={cx(
                    codeBlockContent({ wrap: codeBlock.wrap(), titled: codeBlock.hasTitle(), class: props.class }),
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
                                    <span class="min-w-0 flex-1">
                                        <Show when={line.length > 0} fallback=" ">
                                            {line}
                                        </Show>
                                    </span>
                                </span>
                            )}
                        </For>
                    </Show>
                </code>
            </pre>
            {/* oxlint-enable jsx-a11y/no-noninteractive-tabindex */}
        </>
    )
}
