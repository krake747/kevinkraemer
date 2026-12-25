import { CvFact, CvFactLabel, CvFactValue } from "@features/cv/fact"
import { CvFacts } from "@features/cv/facts"
import { StackRow } from "@pattern/stack"
import { For } from "solid-js"

const CV_FACTS = [
    { label: "domain", value: "Finance" },
    { label: "stack", value: "TypeScript, C#, Go, React" },
    { label: "exploring", value: "Rust, SolidJS" },
    { label: "location", value: "Luxembourg" },
    { label: "languages", value: "EN, LU, DE, FR" },
    { label: "interests", value: "Cyclist, Coding, Learner, Dining" },
]

export function CvSummary() {
    return (
        <div class="animate-fade-up">
            <StackRow class="text-sm">
                <CvFacts>
                    <For each={CV_FACTS}>
                        {(fact) => (
                            <CvFact>
                                <CvFactLabel>{fact.label}</CvFactLabel>
                                <CvFactValue>{fact.value}</CvFactValue>
                            </CvFact>
                        )}
                    </For>
                </CvFacts>
            </StackRow>
        </div>
    )
}
