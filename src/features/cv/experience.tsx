import { sortByOrder, type EmploymentPeriod, type ExperienceEntry } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { CvBullets } from "@features/cv/bullets"
import { CvDates } from "@features/cv/dates"
import { CvEntry } from "@features/cv/entry"
import { CvRole } from "@features/cv/role"
import { CvRowHeader, CvRowHeaderMeta, CvRowHeaderTitle } from "@features/cv/row-header"
import { CvSection } from "@features/cv/section"
import { CvSectionHeading } from "@features/cv/section-heading"
import { Stack, StackRow } from "@pattern/stack"
import { For, type VoidProps } from "solid-js"

const EXPERIENCE_ENTRIES = sortByOrder(siteContent.experience)

function toPeriod(experienceEntry: ExperienceEntry): EmploymentPeriod {
    if (experienceEntry.endDate === null) {
        return { kind: "current", start: experienceEntry.startDate }
    }

    return { kind: "past", start: experienceEntry.startDate, end: experienceEntry.endDate }
}

export function CvExperience(props: VoidProps<{ id: string }>) {
    return (
        <CvSection id={props.id}>
            <CvSectionHeading>Experience</CvSectionHeading>
            <Stack>
                <For each={EXPERIENCE_ENTRIES}>
                    {(experienceEntry) => {
                        const period = toPeriod(experienceEntry)
                        return (
                            <CvEntry period={period}>
                                <StackRow
                                    render={(renderProps) => <article {...renderProps} />}
                                    class="break-inside-avoid"
                                >
                                    <CvRowHeader>
                                        <CvRowHeaderTitle>{experienceEntry.company}</CvRowHeaderTitle>
                                        <CvRowHeaderMeta>{experienceEntry.location}</CvRowHeaderMeta>
                                    </CvRowHeader>
                                    <CvRole>{experienceEntry.role}</CvRole>
                                    <CvDates period={period} />
                                    <CvBullets bullets={experienceEntry.responsibilities} />
                                </StackRow>
                            </CvEntry>
                        )
                    }}
                </For>
            </Stack>
        </CvSection>
    )
}
