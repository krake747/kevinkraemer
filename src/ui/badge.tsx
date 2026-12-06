import { type ComponentProps, type JSX } from "@solidjs/web"
import { cva, cx, type VariantProps } from "@ui/cva.config"
import { renderElement, type RenderProps, type WithRender } from "@ui/render"
import { Show, createMemo, merge, omit } from "solid-js"

export const badge = cva({
    base: "inline-flex items-center border px-2 py-0.5 font-mono text-xs transition-colors [a]:hit-area-x-1 [a]:hit-area-y-3",
    variants: {
        variant: {
            neutral:
                "border-stone-300/60 bg-transparent text-stone-700 [a]:hover:border-emerald-500/30 [a]:hover:text-emerald-800 dark:border-stone-700/60 dark:text-stone-300 dark:[a]:hover:text-emerald-400",
            emerald:
                "border-stone-300/60 bg-transparent text-emerald-800 [a]:hover:border-emerald-500/30 [a]:hover:bg-emerald-500/5 dark:border-stone-700/60 dark:text-emerald-400 dark:[a]:hover:border-emerald-500/30 dark:[a]:hover:bg-emerald-500/10",
        },
    },
    defaultVariants: {
        variant: "neutral",
    },
})

type BadgeTarget = { kind: "internal" } | { kind: "external" }

function badgeTargetAttrs(target: BadgeTarget): { target?: "_blank"; rel?: string } {
    switch (target.kind) {
        case "internal": {
            return {}
        }
        case "external": {
            return { target: "_blank", rel: "noopener noreferrer" }
        }
        default: {
            const exhaustive: never = target
            return exhaustive
        }
    }
}

type BadgeVariants = VariantProps<typeof badge>

type BadgeProps = BadgeVariants &
    ComponentProps<"span"> &
    WithRender<RenderProps & { target?: "_blank"; rel?: string }> & {
        target?: BadgeTarget
    }

export function Badge(props: BadgeProps): JSX.Element {
    const rest = omit(props, "variant", "class", "children", "render", "target")
    const target = () => props.target ?? { kind: "internal" }
    const targetAttributes = createMemo(() => badgeTargetAttrs(target()))
    const isExternal = () => target().kind === "external"
    const merged = merge(rest, {
        get target() {
            return targetAttributes().target
        },
        get rel() {
            return targetAttributes().rel
        },
        get class() {
            return cx(badge({ variant: props.variant, class: props.class }))
        },
        get children() {
            return (
                <>
                    {props.children}
                    <Show when={isExternal()}>
                        <span class="sr-only"> (opens in a new tab)</span>
                    </Show>
                </>
            )
        },
    })
    return renderElement({ defaultTag: "span", render: () => props.render, props: () => merged })
}
