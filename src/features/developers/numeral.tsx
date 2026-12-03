import type { ComponentProps } from "@solidjs/web"
import { formatNumber } from "@ui-sdk/core/number"
import { cx } from "@ui/cva.config"
import { omit, type VoidProps } from "solid-js"

export function DevelopersNumeral(props: VoidProps<ComponentProps<"span"> & { index: number }>) {
    const rest = omit(props, "index", "class", "children")
    return (
        <span
            {...rest}
            aria-hidden="true"
            class={cx("font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400", props.class)}
        >
            {formatNumber(props.index + 1, undefined, { minimumIntegerDigits: 2, useGrouping: false })}
        </span>
    )
}
