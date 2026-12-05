import { DocumentSection, SectionHeading } from "@pattern/section"
import { StackRow } from "@pattern/stack"
import { For } from "solid-js"

const TOKENS = [
    { name: "kk-ground", role: "Page", swatch: "bg-kk-ground" },
    { name: "kk-panel", role: "Panel, input", swatch: "bg-kk-panel" },
    { name: "kk-tint", role: "Code, tinted fill", swatch: "bg-kk-tint" },
    { name: "kk-line", role: "Hairlines", swatch: "bg-kk-line" },
] as const

export function DsTokensSection() {
    return (
        <DocumentSection id="tokens">
            <SectionHeading>tokens · surfaces</SectionHeading>
            <StackRow>
                <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <For each={TOKENS}>
                        {(token) => (
                            <div class="flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    class={`size-8 shrink-0 border border-kk-line ${token.swatch}`}
                                />
                                <span>
                                    <span class="block font-mono text-xs text-stone-900 dark:text-stone-100">
                                        {token.name}
                                    </span>
                                    <span class="block font-mono text-xs text-stone-600 dark:text-stone-400">
                                        {token.role}
                                    </span>
                                </span>
                            </div>
                        )}
                    </For>
                </div>
            </StackRow>
        </DocumentSection>
    )
}
