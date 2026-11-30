import { siteContent } from "@core/content/site-content"
import { canonicalUrlFor } from "@core/site/urls"
import { ProjectList } from "@features/project/list"
import { DocumentPage, PageHeaderTitle } from "@pattern/page"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function ProjectsRoute() {
    return (
        <DocumentPage>
            <header class="animate-rise">
                <TerminalCommandHeader command="ls ~/projects" class="mb-4" />
                <PageHeaderTitle>Projects</PageHeaderTitle>
            </header>
            <Seo title="Projects" description="Case files for selected projects." path="/projects" />
            <BreadcrumbSchema trail={[{ name: "Home", url: canonicalUrlFor("/") }, { name: "Projects" }]} />
            <ProjectList projects={siteContent.projects} />
        </DocumentPage>
    )
}
