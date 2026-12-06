import { DsRow } from "@features/ds/row"
import { BADGE_VARIANTS } from "@features/ds/variants"
import { Badge } from "@ui/badge"
import { For } from "solid-js"

export function DsBadgeBody() {
    return (
        <DsRow>
            <For each={BADGE_VARIANTS}>{(variant) => <Badge variant={variant}>{variant}</Badge>}</For>
            <Badge
                variant="neutral"
                render={(renderProps) => (
                    <a {...renderProps} href="/logs">
                        {renderProps.children}
                    </a>
                )}
            >
                linked
            </Badge>
        </DsRow>
    )
}
