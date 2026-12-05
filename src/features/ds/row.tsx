import { type ParentProps } from "solid-js"

export function DsRow(props: ParentProps) {
    return <div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">{props.children}</div>
}
