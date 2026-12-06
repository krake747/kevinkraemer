import { site } from "@core/site/site-meta"
import { Anchor } from "@ui/anchor"

export function DsAnchorBody() {
    return (
        <div class="flex max-w-prose flex-col gap-8">
            <div class="flex flex-col gap-1.5">
                <span class="font-mono text-xs text-stone-600 dark:text-stone-400">case file</span>
                <Anchor variant="muted" size="2xl" href="/projects/kevinkraemer-com">
                    kevinkraemer.com
                </Anchor>
                <span class="font-mono text-xs text-stone-600 dark:text-stone-400">site · live · 2025</span>
            </div>
            <p class="font-sans text-base/[1.8] text-stone-600 dark:text-stone-400">
                Built like a tool. Read <Anchor href="/logs">the log</Anchor> for the build notes, or find me on{" "}
                <Anchor href={site.socials.github} external>
                    GitHub
                </Anchor>
                .
            </p>
        </div>
    )
}
