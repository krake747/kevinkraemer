import { sectionTrail } from "@core/site/urls"
import {
    LabArticlePricePathsDemo,
    LabArticlePricePathsFrame,
    LabArticlePricePathsSources,
    LabArticlePricePathsStudy,
    LabArticlePricePathsSurprise,
    LabArticlePricePathsWhat,
    LabArticleWhy,
} from "@features/lab/article"
import { DetailPage, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function LabsPricePathsRoute() {
    return (
        <DetailPage
            seo={{
                title: "Price Paths · Labs",
                description: "Same plus 10 percent, different ride. Loss aversion and framing over two price paths.",
                path: "/labs/price-paths",
            }}
        >
            <BreadcrumbSchema trail={sectionTrail("Labs", "/labs", "Price Paths")} />
            <article class="mx-auto max-w-4xl">
                <header class="animate-rise">
                    <TerminalCommandHeader command="cat price-paths.md" class="mb-4" />
                    <PageHeaderTitle>Price Paths</PageHeaderTitle>
                </header>
                <div class="mt-8 flex flex-col gap-8">
                    <LabArticleWhy />
                    <LabArticlePricePathsWhat />
                    <LabArticlePricePathsDemo />
                    <LabArticlePricePathsFrame />
                    <LabArticlePricePathsStudy />
                    <LabArticlePricePathsSurprise />
                    <LabArticlePricePathsSources />
                </div>
                <p class="mt-10">
                    <ReturnToRegister href="/labs">Back to all labs</ReturnToRegister>
                </p>
            </article>
        </DetailPage>
    )
}
