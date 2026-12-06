import { Anchor } from "@ui/anchor"

export function NotFoundRecovery() {
    return (
        <nav
            aria-label="Recovery"
            class="mb-8 flex animate-fade-up flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
            <Anchor href="/llms.txt" variant="muted" size="xs" rel="external">
                llms.txt
            </Anchor>
            <Anchor href="/developers" variant="muted" size="xs">
                developers
            </Anchor>
            <Anchor href="/sitemap-index.xml" variant="muted" size="xs" rel="external">
                sitemap
            </Anchor>
            <Anchor href="/logs" variant="muted" size="xs">
                logs
            </Anchor>
        </nav>
    )
}
