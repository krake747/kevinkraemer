import type { ComponentProps } from "@solidjs/web"
import { Field as BaseField, FieldLabel as BaseFieldLabel } from "@ui-sdk/solid/field"
import { cx } from "@ui/cva.config"
import { omit } from "solid-js"

export function Field(props: ComponentProps<typeof BaseField>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseField {...rest} class={cx("flex flex-col gap-2", props.class)}>
            {props.children}
        </BaseField>
    )
}

export function FieldLabel(props: ComponentProps<typeof BaseFieldLabel>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseFieldLabel {...rest} class={cx("font-mono text-xs text-stone-600 dark:text-stone-400", props.class)}>
            {props.children}
        </BaseFieldLabel>
    )
}
