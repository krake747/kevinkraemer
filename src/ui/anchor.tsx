import type { ComponentProps } from "@solidjs/web"
import { cva, cx, type VariantProps } from "@ui/cva.config"
import { Show, omit } from "solid-js"

export const anchor = cva({
    base: "transition-colors duration-150 ease-out-quart active:opacity-70",
    variants: {
        variant: {
            prose: "text-emerald-800 decoration-emerald-500/30 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300",
            mono: "font-mono wrap-break-word text-emerald-800 decoration-emerald-500/30 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300",
            muted: "font-mono wrap-break-word text-stone-800 decoration-stone-400 hover:text-emerald-800 dark:text-stone-200 dark:decoration-stone-600 dark:hover:text-emerald-400",
        },
        size: {
            xs: "text-xs underline-offset-2",
            sm: "text-sm underline-offset-2",
            base: "text-base underline-offset-2",
            "2xl": "text-2xl underline-offset-4",
        },
        underline: {
            true: "underline",
            false: "no-underline",
        },
    },
    compoundVariants: [{ variant: "muted", size: "2xl", class: "text-stone-900 dark:text-stone-100" }],
    defaultVariants: {
        variant: "prose",
        size: "base",
        underline: true,
    },
})

export type AnchorVariant = NonNullable<VariantProps<typeof anchor>["variant"]>

function targetAttrs(external: boolean, rel: string | undefined): { target?: "_blank"; rel?: string } {
    if (!external) {
        return { rel }
    }

    return {
        target: "_blank",
        rel: rel === undefined ? "noopener noreferrer" : `noopener noreferrer ${rel}`,
    }
}

export function Anchor(props: ComponentProps<"a"> & VariantProps<typeof anchor> & { external?: boolean }) {
    const external = () => props.external ?? false
    const rel = () => (typeof props.rel === "string" ? props.rel : undefined)
    const targetAttributes = () => targetAttrs(external(), rel())
    const rest = omit(props, "variant", "size", "underline", "class", "children", "external", "rel")

    return (
        <a
            {...rest}
            target={targetAttributes().target}
            rel={targetAttributes().rel}
            class={cx(
                anchor({ variant: props.variant, size: props.size, underline: props.underline, class: props.class }),
            )}
        >
            {props.children}
            <Show when={external()}>
                <span class="sr-only"> (opens in a new tab)</span>
            </Show>
        </a>
    )
}
