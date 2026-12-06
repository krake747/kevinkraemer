import { DocumentSection } from "@pattern/section"
import { StackRow } from "@pattern/stack"
import { For, Show } from "solid-js"

const GROUNDS = [
    { name: "kk-ground", note: "Page", swatch: "bg-kk-ground" },
    { name: "kk-panel", note: "Panel, input", swatch: "bg-kk-panel" },
    { name: "kk-tint", note: "Code, tinted fill", swatch: "bg-kk-tint" },
    { name: "kk-line", note: "Hairlines", swatch: "bg-kk-line" },
] as const

const HUES = [
    { name: "stone", note: "Text everywhere", swatch: "bg-stone-500" },
    {
        name: "emerald",
        note: "On states and focus.",
        swatch: "bg-emerald-500",
    },
    { name: "amber", note: "Warnings only", swatch: "bg-amber-500" },
] as const

const STONE_STEPS = [
    "bg-stone-50",
    "bg-stone-100",
    "bg-stone-200",
    "bg-stone-300",
    "bg-stone-400",
    "bg-stone-500",
    "bg-stone-600",
    "bg-stone-700",
    "bg-stone-800",
    "bg-stone-900",
    "bg-stone-950",
] as const

const EMERALD_STEPS = [
    "bg-emerald-50",
    "bg-emerald-100",
    "bg-emerald-200",
    "bg-emerald-300",
    "bg-emerald-400",
    "bg-emerald-500",
    "bg-emerald-600",
    "bg-emerald-700",
    "bg-emerald-800",
    "bg-emerald-900",
    "bg-emerald-950",
] as const

const RAMPS = [
    { name: "stone", steps: STONE_STEPS },
    { name: "emerald", steps: EMERALD_STEPS },
] as const

function TokenSwatches(props: {
    tokens: readonly { name: string; note: string; swatch: string }[]
    columns?: "three" | "four"
}) {
    return (
        <div class={["grid grid-cols-2 gap-4", props.columns === "four" ? "sm:grid-cols-4" : "sm:grid-cols-3"]}>
            <For each={props.tokens}>
                {(token) => (
                    <div class="flex items-center gap-3">
                        <span aria-hidden="true" class={`size-8 shrink-0 border border-kk-line ${token.swatch}`} />
                        <span>
                            <span class="block font-mono text-xs text-stone-900 dark:text-stone-100">{token.name}</span>
                            <span class="block font-mono text-xs text-stone-600 dark:text-stone-400">{token.note}</span>
                        </span>
                    </div>
                )}
            </For>
        </div>
    )
}

function DsColorSection() {
    return (
        <DocumentSection>
            <StackRow class="mt-4">
                <TokenSwatches tokens={HUES} columns="three" />
            </StackRow>
            <StackRow>
                <div class="flex flex-col gap-4">
                    <For each={RAMPS}>
                        {(ramp) => (
                            <div>
                                <p class="mb-2 font-mono text-xs text-stone-900 dark:text-stone-100">{ramp.name}</p>
                                <div class="grid grid-cols-11 gap-1">
                                    <For each={ramp.steps}>
                                        {(swatch) => (
                                            <span
                                                aria-hidden="true"
                                                class={`aspect-square w-full border border-kk-line ${swatch}`}
                                            />
                                        )}
                                    </For>
                                </div>
                            </div>
                        )}
                    </For>
                </div>
            </StackRow>
        </DocumentSection>
    )
}

function DsTypeSection() {
    return (
        <DocumentSection>
            <StackRow>
                <div class="flex flex-col gap-4">
                    <p class="font-sans text-base text-stone-900 dark:text-stone-100">Body copy reads in Geist.</p>
                    <p class="font-mono text-base text-stone-900 dark:text-stone-100">Inputs set in OpenMono.</p>
                    <div class="flex flex-col gap-2 border-t border-kk-line pt-4">
                        <p class="font-mono text-xs text-stone-600 dark:text-stone-400">
                            This is text-xs, the chrome size.
                        </p>
                        <p class="font-sans text-sm text-stone-600 dark:text-stone-400">
                            This is text-sm, the secondary size.
                        </p>
                        <p class="font-sans text-base text-stone-900 dark:text-stone-100">
                            This is text-base, the body size.
                        </p>
                    </div>
                    <div class="flex flex-col gap-2 border-t border-kk-line pt-4">
                        <p class="font-mono text-sm text-stone-600 tabular-nums dark:text-stone-400">
                            0123456789 set tabular, so counts and dates align.
                        </p>
                        <p class="font-mono text-xs tracking-widest text-stone-600 uppercase dark:text-stone-400">
                            Eyebrow labels look like this
                        </p>
                        <p class="max-w-prose font-sans text-base/[1.8] text-stone-600 dark:text-stone-400">
                            Body copy holds its measure and its line height no matter how wide the screen gets.
                        </p>
                    </div>
                </div>
            </StackRow>
        </DocumentSection>
    )
}

function DsSurfacesSection() {
    return (
        <DocumentSection>
            <StackRow>
                <TokenSwatches tokens={GROUNDS} columns="four" />
            </StackRow>
            <StackRow>
                <div class="border border-kk-line bg-kk-panel">
                    <p class="border-b border-kk-line px-4 py-2 font-mono text-xs text-stone-600 dark:text-stone-400">
                        A panel, titled
                    </p>
                    <p class="px-4 py-3 font-mono text-sm text-stone-700 dark:text-stone-300">
                        Panel, hairline, and <span class="rounded-xs bg-kk-tint px-1.5 py-0.5">tint</span> in one place.
                    </p>
                </div>
            </StackRow>
        </DocumentSection>
    )
}

export function DsTokensSection(props: { section: "color" | "typography" | "surfaces" }) {
    return (
        <>
            <Show when={props.section === "color"}>
                <DsColorSection />
            </Show>
            <Show when={props.section === "typography"}>
                <DsTypeSection />
            </Show>
            <Show when={props.section === "surfaces"}>
                <DsSurfacesSection />
            </Show>
        </>
    )
}
