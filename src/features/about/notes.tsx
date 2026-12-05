import { noteStore } from "@core/content/site-content"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { For } from "solid-js"

function noteHeadingId(id: string): string {
    return `about-note-${id}-heading`
}

export function AboutNotes() {
    return (
        <For each={noteStore.aboutNotes()}>
            {(note) => (
                <DocumentSection aria-labelledby={noteHeadingId(note.id)}>
                    <SectionHeading id={noteHeadingId(note.id)}>{note.title}</SectionHeading>
                    <DocumentSectionBody innerHTML={note.html} />
                </DocumentSection>
            )}
        </For>
    )
}
