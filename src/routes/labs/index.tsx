import { canonicalUrlFor } from "@core/site/urls"
import { LabArticleWhy } from "@features/lab/article"
import { LabList } from "@features/lab/list"
import { LABS } from "@features/lab/registry"
import { DocumentPage, PageHeaderTitle } from "@pattern/page"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function LabsRoute() {
    return (
        <DocumentPage>
            <header class="animate-rise">
                <TerminalCommandHeader command="ls ~/labs" class="mb-4" />
                <PageHeaderTitle>Labs</PageHeaderTitle>
            </header>
            <Seo
                title="Labs"
                description="Small experiments about how people decide. Prospect theory, narrow framing, and price paths."
                path="/labs"
            />
            <BreadcrumbSchema trail={[{ name: "Home", url: canonicalUrlFor("/") }, { name: "Labs" }]} />
            <LabArticleWhy />
            <LabList labs={LABS} />
        </DocumentPage>
    )
}
