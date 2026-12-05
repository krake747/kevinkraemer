import { DsRow } from "@features/ds/row"
import { BUTTON_INTENTS } from "@features/ds/variants"
import { Button } from "@ui/button"
import { For } from "solid-js"

export function DsButtonBody() {
    return (
        <DsRow>
            <For each={BUTTON_INTENTS}>{(intent) => <Button intent={intent}>{intent}</Button>}</For>
        </DsRow>
    )
}
