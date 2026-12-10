import { sectionTrail } from "@core/site/urls"
import {
    LabArticleFramingBroad,
    LabArticleFramingDemo,
    LabArticleFramingSources,
    LabArticleFramingWhat,
    LabArticleFramingWhyItMatters,
    LabArticleWhy,
} from "@features/lab/article"
import { DetailPage, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function LabsNarrowFramingRoute() {
    return (
        <DetailPage
            seo={{
                title: "Narrow Framing · Labs",
                description: "Two small frames, one dominated bundle.",
                path: "/labs/narrow-framing",
            }}
        >
            <BreadcrumbSchema trail={sectionTrail("Labs", "/labs", "Narrow Framing")} />
            <article class="mx-auto max-w-4xl">
                <header class="animate-rise">
                    <TerminalCommandHeader command="cat narrow-framing.md" class="mb-4" />
                    <PageHeaderTitle>Narrow Framing</PageHeaderTitle>
                </header>
                <div class="mt-8 flex flex-col gap-8">
                    <LabArticleWhy />
                    <LabArticleFramingWhat />
                    <LabArticleFramingDemo />
                    <LabArticleFramingBroad />
                    <LabArticleFramingWhyItMatters />
                    <LabArticleFramingSources />
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
