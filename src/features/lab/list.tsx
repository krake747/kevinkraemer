import type { LabEntry } from "@features/lab/registry"
import { RegisterRow, RegisterRowDescription, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import { For, type VoidProps } from "solid-js"

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <RegisterRow href={lab.href}>
                        <RegisterRowTitle>{lab.name}</RegisterRowTitle>
                        <RegisterRowDescription>{lab.tagline}</RegisterRowDescription>
                        <RegisterRowMeta>
                            <span>{`${lab.minutes} min`}</span>
                            <span aria-hidden="true">·</span>
                            <span>estimation</span>
                        </RegisterRowMeta>
                    </RegisterRow>
                )}
            </For>
        </ul>
    )
}
