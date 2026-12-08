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
import { ReturnToRegister } from "@pattern/register"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { BreadcrumbSchema } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

const formatYen = (amount: number): string =>
    `¥${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(amount))}`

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
                    <p class="mt-2 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                        estimation · about 5 min
                    </p>
                </header>
                <div class="mt-8 flex flex-col gap-8">
                    <LabArticleWhat />
                    <LabArticleLoss />
                    <DocumentSection aria-labelledby="lab-curve-heading">
                        <SectionHeading id="lab-curve-heading">the curve, your settings</SectionHeading>
                        <DocumentSectionBody>
                            <p>
                                The dashed line is the 1992 estimate. Drag the sliders. The solid line follows, and the
                                readout translates a 100 yen loss into its matching gain.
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
                                <LabValueChartCanvas xName="outcome in yen" yName="value" />
                                <LabValueChartReadout format={formatYen} />
                                <LabValueChartTable format={formatYen} points={[-200, -100, -50, 0, 50, 100, 200]} />
                                <LabValueChartReset>Reset to 1992 medians</LabValueChartReset>
                            </LabValueChartRoot>
                        </div>
                    </DocumentSection>
                    <LabArticleFraming />
                    <LabArticleReference />
                    <LabArticlePractice />
                    <LabArticleLeadership />
                    <LabArticleSources />
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
