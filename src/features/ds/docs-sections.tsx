import type { DsAnatomyRow, DsAtomDocs, DsPractice } from "@features/ds/button-docs"
import { CodeBlock } from "@pattern/code-block"
import { RecordRow, RecordRowLabel } from "@pattern/record"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { Stack, StackRow } from "@pattern/stack"
import { Badge } from "@ui/badge"
import { For } from "solid-js"

function DsUsageSection(props: { docs: DsAtomDocs }) {
    return (
        <DocumentSection>
            <SectionHeading>Usage</SectionHeading>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />}>
                {props.docs.usage}
            </DocumentSectionBody>
            <CodeBlock title={props.docs.importSource} class="mt-4">
                {props.docs.importSnippet}
            </CodeBlock>
        </DocumentSection>
    )
}

function DsAnatomySection(props: { docs: DsAtomDocs }) {
    return (
        <DocumentSection>
            <SectionHeading>Anatomy</SectionHeading>
            <Stack render={(renderProps) => <dl {...renderProps} />} class="flex flex-col gap-2">
                <For each={props.docs.anatomy}>
                    {(row: DsAnatomyRow) => (
                        <RecordRow>
                            <RecordRowLabel>{row.element}</RecordRowLabel>
                            <dd class="font-mono text-sm/[1.8] text-stone-600 dark:text-stone-400">
                                {row.description}
                            </dd>
                        </RecordRow>
                    )}
                </For>
            </Stack>
        </DocumentSection>
    )
}

function DsPracticesSection(props: { docs: DsAtomDocs }) {
    return (
        <DocumentSection>
            <SectionHeading>Best practices</SectionHeading>
            <div class="flex flex-col gap-2">
                <For each={props.docs.practices}>
                    {(practice: DsPractice) => (
                        <StackRow size="compact" class="flex items-baseline gap-4">
                            <Badge
                                tone={practice.kind === "do" ? "emerald" : "neutral"}
                                class="w-16 shrink-0 justify-center"
                            >
                                {practice.kind === "do" ? "Do" : "Don't"}
                            </Badge>
                            <span class="font-mono text-sm/[1.8] text-stone-600 dark:text-stone-400">
                                {practice.text}
                            </span>
                        </StackRow>
                    )}
                </For>
            </div>
        </DocumentSection>
    )
}

export function DsDocsSections(props: { docs: DsAtomDocs }) {
    return (
        <>
            <DsUsageSection docs={props.docs} />
            <DsAnatomySection docs={props.docs} />
            <DsPracticesSection docs={props.docs} />
        </>
    )
}
