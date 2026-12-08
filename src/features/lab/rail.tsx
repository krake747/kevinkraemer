import { LabMeta } from "@features/lab/meta"
import { PanelLabel } from "@pattern/panel"
import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

const LAB_RAIL_TOC = [
    { href: "#lab-what-heading", label: "what" },
    { href: "#lab-loss-heading", label: "loss aversion" },
    { href: "#lab-curve-heading", label: "the curve" },
    { href: "#lab-framing-heading", label: "framing" },
    { href: "#lab-reference-heading", label: "reference point" },
    { href: "#lab-practice-heading", label: "practice" },
    { href: "#lab-leadership-heading", label: "leadership" },
    { href: "#lab-sources-heading", label: "sources" },
] as const

export function LabRail() {
    return (
        <>
            <PanelLabel id="lab-rail-label" class="mb-0 border-b border-kk-line pb-2">
                lab file
            </PanelLabel>
            <LabMeta />
            <nav aria-label="On this page" class="mt-2">
                <PanelLabel class="border-b border-kk-line pb-2">on this page</PanelLabel>
                <ol class="mt-2 flex flex-col gap-2 font-mono text-sm">
                    <For each={LAB_RAIL_TOC}>
                        {(railLink) => (
                            <li>
                                <Anchor href={railLink.href} variant="muted" size="sm" underline={false}>
                                    {railLink.label}
                                </Anchor>
                            </li>
                        )}
                    </For>
                </ol>
            </nav>
        </>
    )
}
