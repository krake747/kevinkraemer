import { site } from "@core/site/site-meta"
import { DsRow } from "@features/ds/row"
import { ANCHOR_VARIANTS } from "@features/ds/variants"
import { Anchor } from "@ui/anchor"
import { For } from "solid-js"

export function DsAnchorBody() {
    return (
        <DsRow>
            <For each={ANCHOR_VARIANTS}>
                {(variant) => (
                    <Anchor variant={variant} href="/ds/color">
                        {variant}
                    </Anchor>
                )}
            </For>
            <Anchor variant="channel" href={site.socials.github} external>
                off-site
            </Anchor>
        </DsRow>
    )
}
