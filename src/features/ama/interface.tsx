import { createAmaConversation } from "@features/ama/create-conversation"
import { AmaForm } from "@features/ama/form"
import { AmaRail } from "@features/ama/rail"
import { AmaTopics } from "@features/ama/topics"
import { AmaTranscript } from "@features/ama/transcript"
import { DisclosureRow, DisclosureRowBody, DisclosureRowTrigger } from "@pattern/disclosure-row"
import { RegisterWithRail, RegisterWithRailMain, RegisterWithRailRail } from "@pattern/register"
import { DocumentSection, SectionHeading } from "@pattern/section"
import { Button } from "@ui/button"
import { Show } from "solid-js"

export function AmaInterface() {
    const { state, actions } = createAmaConversation()

    return (
        <RegisterWithRail>
            <RegisterWithRailMain>
                <div class="flex flex-col gap-10">
                    <DocumentSection
                        aria-labelledby="ama-answers-heading"
                        aria-busy={state.busy() ? "true" : undefined}
                    >
                        <div class="mb-4 flex items-center justify-between">
                            <SectionHeading id="ama-answers-heading" class="mb-0">
                                answers
                            </SectionHeading>
                            <Show when={state.entries().length > 0}>
                                <Button class="shrink-0" onClick={actions.clear}>
                                    clear all
                                </Button>
                            </Show>
                        </div>
                        <AmaTranscript entries={state.entries()} onRetry={actions.retry} onDismiss={actions.dismiss} />
                    </DocumentSection>
                    <div class="lg:hidden">
                        <DisclosureRow>
                            <DisclosureRowTrigger>
                                <span class="group-data-open:hidden">+ questions</span>
                                <span class="hidden group-data-open:inline">− questions</span>
                            </DisclosureRowTrigger>
                            <DisclosureRowBody>
                                <AmaTopics busy={state.busy()} onSelect={actions.selectTopic} />
                            </DisclosureRowBody>
                        </DisclosureRow>
                    </div>
                    <DocumentSection aria-labelledby="ama-question-heading">
                        <SectionHeading id="ama-question-heading">question</SectionHeading>
                        <AmaForm
                            input={state.input()}
                            busy={state.busy()}
                            onInput={actions.updateInput}
                            onKeyDown={(event) => {
                                actions.handleKeyDown(event)
                            }}
                            onSubmit={actions.submitCurrent}
                            inputRef={actions.inputRef}
                        />
                    </DocumentSection>
                </div>
            </RegisterWithRailMain>
            <RegisterWithRailRail labelledby="ama-questions-label">
                <AmaRail busy={state.busy()} onSelect={actions.selectTopic} />
            </RegisterWithRailRail>
        </RegisterWithRail>
    )
}
