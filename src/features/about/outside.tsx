import { ABOUT_OUTSIDE_BODY, ABOUT_OUTSIDE_HEADING } from "@core/content/about-page"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"

export function AboutOutside() {
    return (
        <DocumentSection aria-labelledby="about-outside-heading">
            <SectionHeading id="about-outside-heading">{ABOUT_OUTSIDE_HEADING}</SectionHeading>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />}>
                {ABOUT_OUTSIDE_BODY}
            </DocumentSectionBody>
        </DocumentSection>
    )
}
