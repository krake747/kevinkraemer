import { DsRow } from "@features/ds/row"
import { CHIP_SELECTED } from "@features/ds/variants"
import { Chip } from "@ui/chip"
import { For } from "solid-js"

export function DsChipBody() {
    return (
        <DsRow>
            <For each={CHIP_SELECTED}>
                {(selected) => <Chip selected={selected}>{selected ? "filter on" : "filter"}</Chip>}
            </For>
        </DsRow>
    )
}
