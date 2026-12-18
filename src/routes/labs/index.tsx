import { LABS_TITLE } from "@core/lab/article-content"
import { canonicalUrlFor } from "@core/site/urls"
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
                <PageHeaderTitle>{LABS_TITLE}</PageHeaderTitle>
            </header>
            <Seo
                title="Labs"
                description="Small experiments about how people decide. Prospect theory first."
                path="/labs"
            />
            <BreadcrumbSchema trail={[{ name: "Home", url: canonicalUrlFor("/") }, { name: "Labs" }]} />
            <LabList labs={LABS} />
        </DocumentPage>
    )
}
