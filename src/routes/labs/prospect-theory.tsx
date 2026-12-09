import { sectionTrail } from "@core/site/urls"
import {
    LabArticleEvaluation,
    LabArticleFraming,
    LabArticleLoss,
    LabArticleReference,
    LabArticleSources,
    LabArticleWhat,
    LabArticleWhy,
} from "@features/lab/article"
import { LabDemoBet, LabDemoFrame, LabDemoReference } from "@features/lab/demo"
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
                    <PageHeaderTitle>Prospect Theory</PageHeaderTitle>
                </header>
                <div class="mt-8 flex flex-col gap-8">
                    <LabArticleWhy />
                    <LabArticleWhat />
                    <LabArticleEvaluation />
                    <LabArticleLoss />
                    <DocumentSection aria-labelledby="lab-bet-heading">
                        <SectionHeading id="lab-bet-heading">the coin flip</SectionHeading>
                        <div class="mt-6">
                            <LabDemoBet />
                        </div>
                    </DocumentSection>
                    <DocumentSection aria-labelledby="lab-curve-heading">
                        <SectionHeading id="lab-curve-heading">the curve, your settings</SectionHeading>
                        <DocumentSectionBody>
                            <p>
                                The dashed line is the 1992 estimate. Drag the sliders or move your pointer over the
                                chart. The solid line follows your settings, and the readout below shows the gain that
                                matches a loss of €100.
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
                                <LabValueChartFormula />
                                <LabValueChartCanvas xName="outcome in euros" yName="value" />
                                <LabValueChartReadout format={formatEuro} />
                                <LabValueChartReset>Reset to 1992 medians</LabValueChartReset>
                            </div>
                        </LabValueChartRoot>
                    </DocumentSection>
                    <LabArticleFraming />
                    <DocumentSection aria-labelledby="lab-flip-heading">
                        <SectionHeading id="lab-flip-heading">the two frames</SectionHeading>
                        <div class="mt-6">
                            <LabDemoFrame />
                        </div>
                    </DocumentSection>
                    <LabArticleReference />
                    <DocumentSection aria-labelledby="lab-zero-heading">
                        <SectionHeading id="lab-zero-heading">expected bonus</SectionHeading>
                        <div class="mt-6">
                            <LabDemoReference />
                        </div>
                    </DocumentSection>
                    <LabArticleSources />
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
