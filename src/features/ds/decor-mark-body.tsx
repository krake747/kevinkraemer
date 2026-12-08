import { DecorMark } from "@ui/decor-mark"

function IntersectionSpecimen(props: { arm: "full" | "short"; label: string }) {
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
            <span class="font-mono text-xs text-stone-600 dark:text-stone-400">{props.label}</span>
        </div>
    )
}

export function DsDecorMarkBody() {
    return (
        <div class="flex flex-wrap justify-center gap-8">
            <IntersectionSpecimen arm="full" label="full arm" />
            <IntersectionSpecimen arm="short" label="short arm" />
        </div>
    )
}
