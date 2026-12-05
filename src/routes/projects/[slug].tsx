import { findById } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { sectionTrail } from "@core/site/urls"
import { ProjectEntry } from "@features/project/entry"
import { DetailPage, PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Meta } from "@solidjs/meta"
import { type RouteProps } from "@solidjs/router"
import { defineFileRoute } from "@solidjs/router/fs"
import { httpStatus } from "@solidjs/web"
import { Show } from "solid-js"

export const route = defineFileRoute("/projects/:slug")

function ProjectNotFoundPage() {
    httpStatus(404)

    return (
        <PageColumn>
            <Seo title="Case file not found" description="The requested case file does not exist." />
            <Meta name="robots" content="noindex, nofollow" />
            <header>
                <TerminalCommandHeader command="cat missing.txt" class="mb-4" />
                <PageHeaderTitle>Case file not found</PageHeaderTitle>
            </header>
            <ReturnToRegister href="/projects" class="mt-6">
                Back to all case files
            </ReturnToRegister>
        </PageColumn>
    )
}

export default function ProjectRoute(props: RouteProps<typeof route>) {
    const maybeProject = () => findById(siteContent.projects, props.params.slug)

    return (
        <Show when={maybeProject()} fallback={<ProjectNotFoundPage />}>
            {(project) => (
                <DetailPage
                    seo={{
                        title: `${project().name} · Projects`,
                        description: project().tagline,
                        path: `/projects/${project().id}`,
                    }}
                >
                    <BreadcrumbSchema trail={sectionTrail("Projects", "/projects", project().name)} />
                    <ProjectEntry project={project()} />
                </DetailPage>
            )}
        </Show>
    )
}
