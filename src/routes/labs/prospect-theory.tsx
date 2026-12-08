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
import {
    LabValueChartCanvas,
    LabValueChartControls,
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
                    <p class="mt-3 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                        live · estimation · about 5 min
                        <span aria-hidden="true" class="ml-2 inline-block size-2 bg-emerald-500/70" />
                    </p>
                </header>
                <div class="mt-8 flex flex-col gap-8">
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
                                The dashed line is the 1992 estimate. Drag the sliders and hover the stage to probe it.
                                The solid line follows, and the readout translates a €100 loss into its matching gain.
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
                                <LabValueChartReset>Reset to 1992 medians</LabValueChartReset>
                            </div>
                        </LabValueChartRoot>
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
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
