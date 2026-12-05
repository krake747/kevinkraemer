import type { ComponentProps } from "@solidjs/web"
import { cva, cx, type VariantProps } from "@ui/cva.config"
import { omit } from "solid-js"

export const button = cva({
    base: "hit-area-x-2 hit-area-y-3.5 font-mono text-xs transition-[color,background-color,border-color,scale] duration-150 ease-out-quart active:scale-97 select-none [-webkit-touch-callout:none]",
    variants: {
        variant: {
            primary:
                "inline-flex items-center justify-center bg-stone-900 px-3 py-1.5 text-stone-100 hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-white",
            secondary:
                "inline-flex items-center justify-center border border-kk-line bg-transparent px-3 py-1.5 text-stone-700 hover:bg-kk-tint hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100",
            ghost: "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100",
        },
    },
    defaultVariants: {
        variant: "ghost",
    },
})

export function Button(props: ComponentProps<"button"> & VariantProps<typeof button>) {
    const rest = omit(props, "variant", "class", "children")

    return (
        <button
            {...rest}
            type={props.type ?? "button"}
            class={cx(button({ variant: props.variant, class: props.class }))}
        >
            {props.children}
        </button>
    )
}
