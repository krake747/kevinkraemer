import { DsRow } from "@features/ds/row"
import { BUTTON_VARIANTS } from "@features/ds/variants"
import { Button } from "@ui/button"
import { For } from "solid-js"

export function DsButtonBody() {
    return (
        <DsRow>
            <For each={BUTTON_VARIANTS}>{(variant) => <Button variant={variant}>{variant}</Button>}</For>
        </DsRow>
    )
}
