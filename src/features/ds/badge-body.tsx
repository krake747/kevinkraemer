import { DsRow } from "@features/ds/row"
import { BADGE_TONES } from "@features/ds/variants"
import { Badge } from "@ui/badge"
import { For } from "solid-js"

export function DsBadgeBody() {
    return (
        <DsRow>
            <For each={BADGE_TONES}>{(tone) => <Badge tone={tone}>{tone}</Badge>}</For>
            <Badge tone="neutral" interactive>
                interactive
            </Badge>
        </DsRow>
    )
}
