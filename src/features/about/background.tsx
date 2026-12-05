import { ABOUT_BACKGROUND_BODY, ABOUT_BACKGROUND_HEADING } from "@core/content/about-page"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"

export function AboutBackground() {
    return (
        <DocumentSection aria-labelledby="about-background-heading">
            <SectionHeading id="about-background-heading">{ABOUT_BACKGROUND_HEADING}</SectionHeading>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />}>
                {ABOUT_BACKGROUND_BODY}
            </DocumentSectionBody>
        </DocumentSection>
    )
}
