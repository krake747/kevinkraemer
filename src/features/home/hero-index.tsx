import { RecordRowLabel } from "@pattern/record"
import { SectionHeading } from "@pattern/section"
import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

const HERO_INDEX = [
    { label: "Projects", href: "/projects", display: "ls ~/projects" },
    { label: "Contact", href: "/contact", display: "say hello" },
    { label: "Ask", href: "/ama", display: 'echo "ask anything"' },
] as const

export function HomeHeroIndex() {
    return (
        <div class="mt-12">
            <SectionHeading id="hero-index-heading">index.html</SectionHeading>
            <dl class="flex flex-col gap-3 font-mono text-sm">
                <For each={HERO_INDEX}>
                    {(heroLink) => (
                        <div class="grid grid-cols-[6rem_1fr] items-baseline gap-4">
                            <RecordRowLabel>{heroLink.label}</RecordRowLabel>
                            <dd>
                                <Anchor href={heroLink.href} variant="channel" class="hit-area-y-2">
                                    {heroLink.display}
                                </Anchor>
                            </dd>
                        </div>
                    )}
                </For>
            </dl>
        </div>
    )
}
