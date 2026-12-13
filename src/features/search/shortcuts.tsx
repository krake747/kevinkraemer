import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

const QUICK_LINKS = [
    { href: "/logs", label: "~/logs" },
    { href: "/career", label: "~/career" },
    { href: "/about", label: "~/about" },
    { href: "/uses", label: "~/uses" },
]

export function SearchShortcuts() {
    return (
        <div class="mt-4 flex flex-wrap gap-2">
            <For each={QUICK_LINKS}>
                {(link) => (
                    <Anchor
                        href={link.href}
                        variant="muted"
                        size="xs"
                        underline={false}
                        class="hit-area-y-2.5 border border-kk-line px-2.5 py-1 hover:border-emerald-500/30"
                    >
                        {link.label}
                    </Anchor>
                )}
            </For>
        </div>
    )
}
