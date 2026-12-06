import type { ComponentProps } from "@solidjs/web"
import { Toggle as TogglePrimitive } from "@ui-sdk/solid/toggle"
import { cva, cx } from "@ui/cva.config"
import { omit } from "solid-js"

const toggle = cva({
    base: "hit-area-x-1 hit-area-y-3 inline-flex items-center border border-stone-300/60 bg-transparent px-2 py-0.5 font-mono text-xs text-stone-700 transition-[color,background-color,border-color,scale] duration-150 ease-out-quart hover:border-stone-400 hover:bg-kk-tint active:scale-97 data-pressed:border-emerald-500/30 data-pressed:bg-emerald-500/10 data-pressed:text-emerald-800 data-pressed:hover:border-emerald-500/30 data-pressed:hover:bg-emerald-500/10 dark:border-stone-700/60 dark:text-stone-400 dark:hover:border-stone-600 dark:hover:bg-kk-tint/50 dark:data-pressed:border-emerald-500/30 dark:data-pressed:bg-emerald-500/20 dark:data-pressed:text-emerald-400 dark:data-pressed:hover:border-emerald-500/30 dark:data-pressed:hover:bg-emerald-500/20",
})

export function Toggle(props: ComponentProps<typeof TogglePrimitive>) {
    const rest = omit(props, "class", "children")

    return (
        <TogglePrimitive {...rest} class={cx(toggle({ class: props.class }))}>
            {props.children}
        </TogglePrimitive>
    )
}
