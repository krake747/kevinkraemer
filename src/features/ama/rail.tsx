import { AmaTopics } from "@features/ama/topics"
import { PanelLabel } from "@pattern/panel"
import type { VoidProps } from "solid-js"

export function AmaRail(props: VoidProps<{ busy: boolean; onSelect: (question: string) => void }>) {
    return (
        <div>
            <PanelLabel id="ama-questions-label">questions</PanelLabel>
            <AmaTopics busy={props.busy} onSelect={props.onSelect} />
        </div>
    )
}
