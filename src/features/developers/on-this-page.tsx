import { DevelopersNumeral } from "@features/developers/numeral"
import { StackRow } from "@pattern/stack"
import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

const ON_THIS_PAGE = [
    { href: "#resources-heading", label: "resources" },
    { href: "#quickstart-heading", label: "quickstart" },
    { href: "#json-errors-heading", label: "json errors" },
    { href: "#responses-heading", label: "responses" },
    { href: "#stability-heading", label: "stability" },
]

export function DevelopersOnThisPage() {
    return (
        <StackRow render={(renderProps) => <nav {...renderProps} />} size="compact" aria-label="On this page">
            <ol class="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
                <For each={ON_THIS_PAGE}>
                    {(pageSection, index) => (
                        <li class="flex items-center gap-2">
                            <DevelopersNumeral index={index()} />{" "}
                            <Anchor href={pageSection.href} variant="mono" size="sm" class="hit-area-y-2">
                                {pageSection.label}
                            </Anchor>
                        </li>
                    )}
                </For>
            </ol>
        </StackRow>
    )
}
