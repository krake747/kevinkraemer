import { prospectTheorySections, PROSPECT_THEORY_TITLE } from "@core/lab/article-content"
import { sectionTrail } from "@core/site/urls"
import {
    LabArticleLoss,
    LabArticleReference,
    LabArticleSources,
    LabArticleWhat,
    LabArticleWhy,
    LabArticleWhyItMatters,
} from "@features/lab/article"
import { LabArticleText } from "@features/lab/article-text"
import { formatEuro } from "@features/lab/format"
import {
    LabValueChartCanvas,
    LabValueChartControls,
    LabValueChartFormula,
    LabValueChartParam,
    LabValueChartReadout,
    LabValueChartReset,
    LabValueChartRoot,
} from "@features/lab/value-chart"
import { DetailPage, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { BreadcrumbSchema } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

import "katex/dist/katex.min.css"

export default function LabsProspectTheoryRoute() {
    return (
        <DetailPage
            seo={{
                title: "Prospect Theory · Labs",
                description: "Loss aversion, framing, and reference points.",
                path: "/labs/prospect-theory",
            }}
        >
            <BreadcrumbSchema trail={sectionTrail("Labs", "/labs", "Prospect Theory")} />
            <article class="mx-auto max-w-4xl">
                <header class="animate-rise">
                    <TerminalCommandHeader command="cat prospect-theory.md" class="mb-4" />
                    <PageHeaderTitle>{PROSPECT_THEORY_TITLE}</PageHeaderTitle>
                </header>
                <div class="mt-8 flex flex-col gap-8">
                    <LabArticleWhy />
                    <LabArticleWhat />
                    <LabArticleLoss />
                    <DocumentSection id="lab-curve" aria-labelledby="lab-curve-heading" class="scroll-mt-24">
                        <SectionHeading id="lab-curve-heading">{prospectTheorySections.curve.heading}</SectionHeading>
                        <DocumentSectionBody>
                            <p>
                                <LabArticleText block={prospectTheorySections.curve.blocks.b0} />
                            </p>
                            <LabValueChartFormula />
                            <p>
                                <LabArticleText block={prospectTheorySections.curve.blocks.b1} />
                            </p>
                        </DocumentSectionBody>
                        <LabValueChartRoot>
                            <div class="mt-6 flex flex-col gap-6">
                                <LabValueChartControls>
                                    <LabValueChartParam param="alpha" min={0.5} max={1.2} step={0.01}>
                                        Gains alpha
                                    </LabValueChartParam>
                                    <LabValueChartParam param="beta" min={0.5} max={1.2} step={0.01}>
                                        Losses beta
                                    </LabValueChartParam>
                                    <LabValueChartParam param="lambda" min={1} max={4} step={0.05}>
                                        Loss aversion
                                    </LabValueChartParam>
                                </LabValueChartControls>
                                <LabValueChartCanvas xName="outcome in euros" yName="value" />
                                <LabValueChartReadout format={formatEuro} />
                                <LabValueChartReset>Reset to the 1992 estimate</LabValueChartReset>
                            </div>
                        </LabValueChartRoot>
                    </DocumentSection>
                    <LabArticleReference />
                    <LabArticleWhyItMatters />
                    <LabArticleSources />
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
