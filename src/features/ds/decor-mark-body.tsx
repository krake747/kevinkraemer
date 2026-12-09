import { DecorMark } from "@ui/decor-mark"
import type { ParentProps } from "solid-js"

function IntersectionSpecimen(props: ParentProps<{ arm: "full" | "short" }>) {
    return (
        <div class="flex flex-col items-center gap-3">
            <div class="grid size-36 grid-cols-2 grid-rows-2 border border-kk-line bg-kk-ground">
                <div class="relative border-r border-b border-kk-line">
                    <DecorMark position="bottom-right" arm={props.arm} />
                </div>
                <div class="border-b border-kk-line" />
                <div class="border-r border-kk-line" />
                <div />
            </div>
            <span class="font-mono text-xs text-stone-600 dark:text-stone-400">{props.children}</span>
        </div>
    )
}

export function DsDecorMarkBody() {
    return (
        <div class="flex flex-wrap justify-center gap-8">
            <IntersectionSpecimen arm="full">full arm</IntersectionSpecimen>
            <IntersectionSpecimen arm="short">short arm</IntersectionSpecimen>
        </div>
    )
}
