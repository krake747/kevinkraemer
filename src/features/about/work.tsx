import { ABOUT_WORK_BODY, ABOUT_WORK_HEADING } from "@core/content/about-page"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"

export function AboutWork() {
    return (
        <DocumentSection aria-labelledby="about-work-heading">
            <SectionHeading id="about-work-heading">{ABOUT_WORK_HEADING}</SectionHeading>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />}>
                {ABOUT_WORK_BODY}
            </DocumentSectionBody>
        </DocumentSection>
    )
}
