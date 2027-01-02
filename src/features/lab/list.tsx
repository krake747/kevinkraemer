import type { LabEntry } from "@features/lab/registry"
import { FeaturedRow } from "@pattern/register"
import { For, type VoidProps } from "solid-js"

export function LabList(props: VoidProps<{ labs: Array<LabEntry> }>) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <For each={props.labs}>
                {(lab) => (
                    <FeaturedRow
                        href={lab.href}
                        title={lab.name}
                        meta={["live", "estimation", `${lab.minutes} min`]}
                        figure={lab.figure}
                        tagline={lab.tagline}
                    />
                )}
            </For>
        </ul>
    )
}
