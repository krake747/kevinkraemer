import { prospectTheorySections } from "@core/lab/article-content"
import { LabArticleText } from "@features/lab/article-text"
import { LabDemoBet, LabDemoReference } from "@features/lab/demo"
import { renderMath } from "@features/lab/format"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"

export function LabArticleWhy() {
    return (
        <DocumentSection aria-labelledby="lab-why-heading">
            <SectionHeading id="lab-why-heading">{prospectTheorySections.why.heading}</SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.why.blocks.b0} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.why.blocks.b1} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.why.blocks.b2} />
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhat() {
    return (
        <DocumentSection aria-labelledby="lab-what-heading">
            <SectionHeading id="lab-what-heading">{prospectTheorySections.what.heading}</SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.what.blocks.b0} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.what.blocks.b1} />
                </p>
                <ul class="list-disc pl-5">
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b2} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b3} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b4} />
                    </li>
                </ul>
                <p>
                    <LabArticleText block={prospectTheorySections.what.blocks.b5} />
                </p>
                <div
                    class="text-stone-900 dark:text-stone-100"
                    innerHTML={renderMath("V = \\sum_{i=1}^n \\pi(p_i) v(x_i)", true)}
                />
                <ul class="list-disc pl-5">
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b6} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b7} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b8} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b9} />
                    </li>
                    <li>
                        <LabArticleText block={prospectTheorySections.what.blocks.b10} />
                    </li>
                </ul>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleLoss() {
    return (
        <DocumentSection aria-labelledby="lab-loss-heading">
            <SectionHeading id="lab-loss-heading">{prospectTheorySections.loss.heading}</SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.loss.blocks.b0} />
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabDemoBet />
            </div>
            <DocumentSectionBody class="mt-4">
                <p>
                    <LabArticleText block={prospectTheorySections.loss.blocksAfterDemo?.b0} />
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleReference() {
    return (
        <DocumentSection aria-labelledby="lab-reference-heading">
            <SectionHeading id="lab-reference-heading">{prospectTheorySections.reference.heading}</SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.reference.blocks.b0} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.reference.blocks.b1} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.reference.blocks.b2} />
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabDemoReference />
            </div>
            <DocumentSectionBody class="mt-4">
                <p>
                    <LabArticleText block={prospectTheorySections.reference.blocksAfterDemo?.b0} />
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhyItMatters() {
    return (
        <DocumentSection aria-labelledby="lab-why-it-matters-heading">
            <SectionHeading id="lab-why-it-matters-heading">
                {prospectTheorySections.whyItMatters.heading}
            </SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.whyItMatters.blocks.b0} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.whyItMatters.blocks.b1} />
                </p>
                <p>
                    <LabArticleText block={prospectTheorySections.whyItMatters.blocks.b2} />
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleSources() {
    return (
        <DocumentSection aria-labelledby="lab-sources-heading">
            <SectionHeading id="lab-sources-heading">{prospectTheorySections.sources.heading}</SectionHeading>
            <DocumentSectionBody>
                <p>
                    <LabArticleText block={prospectTheorySections.sources.blocks.b0} />
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}
