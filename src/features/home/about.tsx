import { sortByOrder, type AboutEntry } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { DocumentSectionBody, SectionHeading } from "@pattern/section"
import { TerminalCommandHeader, TerminalSection } from "@pattern/terminal"
import { For, type VoidProps } from "solid-js"

type Column = {
    entries: AboutEntry[]
    class: string
}

function headingId(id: string): string {
    return `story-${id}-heading`
}

const SORTED_ABOUT = sortByOrder(siteContent.about)
const ABOUT_BY_ID = new Map(SORTED_ABOUT.map((aboutEntry) => [aboutEntry.id, aboutEntry] as const))

function byId(id: string): AboutEntry {
    const foundEntry = ABOUT_BY_ID.get(id)
    if (foundEntry === undefined) {
        throw new Error(`Missing about entry: ${id}`)
    }

    return foundEntry
}

const ABOUT_COLUMNS: Column[] = [
    { entries: [byId("intro"), byId("current-role")], class: "flex flex-col gap-12 lg:col-span-5" },
    { entries: [byId("philosophy"), byId("elsewhere")], class: "flex flex-col gap-12 lg:col-span-7 lg:pl-12" },
]

export function HomeAbout(props: VoidProps<{ id: string }>) {
    return (
        <TerminalSection id={props.id}>
            <TerminalCommandHeader id={`${props.id}-command`} command="cat story.md" class="reveal-item mb-8" />
            <div class="grid gap-12 lg:grid-cols-12">
                <For each={ABOUT_COLUMNS}>
                    {(column) => (
                        <div class={column.class}>
                            <For each={column.entries}>
                                {(aboutEntry) => (
                                    <div class="reveal-item">
                                        <SectionHeading id={headingId(aboutEntry.id)}>
                                            {aboutEntry.title}
                                        </SectionHeading>
                                        <DocumentSectionBody innerHTML={aboutEntry.html} />
                                    </div>
                                )}
                            </For>
                        </div>
                    )}
                </For>
            </div>
        </TerminalSection>
    )
}
