import { StackRow } from "@pattern/stack"
import type { ComponentProps } from "@solidjs/web"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/solid/collapsible"
import { cx } from "@ui/cva.config"
import { omit, type ParentProps } from "solid-js"

export function DisclosureRow(props: ParentProps<{ class?: string }>) {
    return (
        <Collapsible
            render={(rootProps) => (
                <StackRow
                    {...rootProps}
                    size="compact"
                    class={cx("group accordion lg:hidden", rootProps.class, props.class)}
                />
            )}
        >
            {props.children}
        </Collapsible>
    )
}

export function DisclosureRowSummary(props: ComponentProps<typeof CollapsibleTrigger>) {
    const rest = omit(props, "class", "children")
    return (
        <CollapsibleTrigger
            {...rest}
            class={cx(
                "-mx-4 -my-3 flex min-h-11 w-full cursor-pointer list-none items-center px-4 text-left font-mono text-xs text-stone-600 select-none dark:text-stone-400",
                props.class,
            )}
        >
            {props.children}
        </CollapsibleTrigger>
    )
}

export function DisclosureRowBody(props: ComponentProps<typeof CollapsiblePanel>) {
    const rest = omit(props, "class", "children", "keepMounted")
    return (
        <CollapsiblePanel {...rest} keepMounted class={cx("mt-3", props.class)}>
            {props.children}
        </CollapsiblePanel>
    )
}
