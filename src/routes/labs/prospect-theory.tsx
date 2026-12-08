import { sectionTrail } from "@core/site/urls"
import {
    LabArticleFraming,
    LabArticleLeadership,
    LabArticleLoss,
    LabArticlePractice,
    LabArticleReference,
    LabArticleSources,
    LabArticleWhat,
} from "@features/lab/article"
import { LabDemoBet, LabDemoFrame, LabDemoReference } from "@features/lab/demo"
import { formatEuro } from "@features/lab/format"
import { LabRail } from "@features/lab/rail"
import {
    LabValueChartCanvas,
    LabValueChartControls,
    LabValueChartParam,
    LabValueChartReadout,
    LabValueChartReset,
    LabValueChartRoot,
    LabValueChartTable,
} from "@features/lab/value-chart"
import { DetailPage, PageHeaderTitle } from "@pattern/page"
import { RegisterWithRail, RegisterWithRailMain, RegisterWithRailRail, ReturnToRegister } from "@pattern/register"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { BreadcrumbSchema } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Badge } from "@ui/badge"

export default function LabsProspectTheoryRoute() {
    return (
        <DetailPage
            seo={{
                title: "Prospect Theory · Labs",
                description: "Loss aversion, framing, and reference points, with one configurable value curve.",
                path: "/labs/prospect-theory",
            }}
        >
            <BreadcrumbSchema trail={sectionTrail("Labs", "/labs", "Prospect Theory")} />
            <article class="mx-auto max-w-4xl">
                <header class="animate-rise">
                    <TerminalCommandHeader command="cat prospect-theory.md" class="mb-4" />
                    <PageHeaderTitle>Prospect Theory for Engineers</PageHeaderTitle>
                    <p class="mt-3 flex flex-wrap gap-1.5" aria-label="Lab signals">
                        <Badge variant="emerald">live</Badge>
                        <Badge>estimation</Badge>
                        <Badge>about 5 min</Badge>
                    </p>
                    <p class="mt-6 flex flex-col gap-1 font-mono tabular-nums">
                        <span class="text-3xl text-stone-900 dark:text-stone-100">2.25×</span>
                        <span class="text-xs text-stone-600 dark:text-stone-400">
                            losses loom larger than gains · 1992 estimate
                        </span>
                    </p>
                </header>
                <LabValueChartRoot>
                    <RegisterWithRail width="wide">
                        <RegisterWithRailMain spacing="loose">
                            <LabArticleWhat />
                            <LabArticleLoss />
                            <DocumentSection aria-labelledby="lab-bet-heading">
                                <SectionHeading id="lab-bet-heading">take the flip</SectionHeading>
                                <div class="mt-6">
                                    <LabDemoBet />
                                </div>
                            </DocumentSection>
                            <DocumentSection aria-labelledby="lab-curve-heading">
                                <SectionHeading id="lab-curve-heading">the curve, your settings</SectionHeading>
                                <DocumentSectionBody>
                                    <p>
                                        The dashed line is the 1992 estimate. Drag the sliders and hover the stage to
                                        probe it. The solid line follows, and the readout translates a €100 loss into
                                        its matching gain. The rail keeps that figure while you read on.
                                    </p>
                                </DocumentSectionBody>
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
                                    <LabValueChartTable
                                        format={formatEuro}
                                        points={[-200, -100, -50, 0, 50, 100, 200]}
                                    />
                                    <LabValueChartReset>Reset to 1992 medians</LabValueChartReset>
                                </div>
                            </DocumentSection>
                            <LabArticleFraming />
                            <DocumentSection aria-labelledby="lab-flip-heading">
                                <SectionHeading id="lab-flip-heading">flip the frame</SectionHeading>
                                <div class="mt-6">
                                    <LabDemoFrame />
                                </div>
                            </DocumentSection>
                            <LabArticleReference />
                            <DocumentSection aria-labelledby="lab-zero-heading">
                                <SectionHeading id="lab-zero-heading">move the zero line</SectionHeading>
                                <div class="mt-6">
                                    <LabDemoReference />
                                </div>
                            </DocumentSection>
                            <LabArticlePractice />
                            <LabArticleLeadership />
                            <LabArticleSources />
                        </RegisterWithRailMain>
                        <RegisterWithRailRail labelledby="lab-rail-label">
                            <LabRail />
                        </RegisterWithRailRail>
                    </RegisterWithRail>
                </LabValueChartRoot>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
