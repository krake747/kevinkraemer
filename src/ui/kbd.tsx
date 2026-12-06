import type { ComponentProps } from "@solidjs/web"
import { cx } from "@ui/cva.config"
import { omit } from "solid-js"

export function Kbd(props: ComponentProps<"kbd">) {
    const rest = omit(props, "class", "children")
    return (
        <kbd
            {...rest}
            class={cx(
                "pointer-events-none inline-flex items-center border border-stone-300 px-1.5 py-0.5 font-mono text-xs select-none dark:border-stone-700",
                props.class,
            )}
        >
            {props.children}
        </kbd>
    )
}

export function KbdGroup(props: ComponentProps<"span">) {
    const rest = omit(props, "class", "children")
    return (
        <span {...rest} class={cx("inline-flex items-center gap-1", props.class)}>
            {props.children}
        </span>
    )
}
