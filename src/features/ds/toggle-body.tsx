import { DsRow } from "@features/ds/row"
import { Toggle } from "@ui/toggle"
import { createSignal } from "solid-js"

export function DsToggleBody() {
    const [pressed, setPressed] = createSignal(false)

    return (
        <DsRow>
            <Toggle pressed={pressed()} onPressedChange={setPressed}>
                filter
            </Toggle>
        </DsRow>
    )
}
