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
import { LabMeta } from "@features/lab/meta"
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

const formatEuro = (amount: number): string =>
    new Intl.NumberFormat("en-IE", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
    }).format(Math.round(amount))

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
                <div class="mt-8 mb-12 lg:hidden">
                    <LabMeta />
                </div>
                <RegisterWithRail width="wide">
                    <RegisterWithRailMain spacing="loose">
                        <LabArticleWhat />
                        <LabArticleLoss />
                        <DocumentSection aria-labelledby="lab-curve-heading">
                            <SectionHeading id="lab-curve-heading">the curve, your settings</SectionHeading>
                            <DocumentSectionBody>
                                <p>
                                    The dashed line is the 1992 estimate. Drag the sliders and hover the stage to probe
                                    it. The solid line follows, and the readout translates a €100 loss into its matching
                                    gain.
                                </p>
                            </DocumentSectionBody>
                            <div class="mt-6 flex flex-col gap-6">
                                <LabValueChartRoot>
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
                                </LabValueChartRoot>
                            </div>
                        </DocumentSection>
                        <LabArticleFraming />
                        <LabArticleReference />
                        <LabArticlePractice />
                        <LabArticleLeadership />
                        <LabArticleSources />
                    </RegisterWithRailMain>
                    <RegisterWithRailRail labelledby="lab-rail-label">
                        <LabRail />
                    </RegisterWithRailRail>
                </RegisterWithRail>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
