import { findById } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { sectionTrail } from "@core/site/urls"
import { ProjectEntry } from "@features/project/entry"
import { ProjectNotFound } from "@features/project/not-found"
import { DetailPage } from "@pattern/page"
import { BreadcrumbSchema } from "@pattern/seo"
import { type RouteProps } from "@solidjs/router"
import { defineFileRoute } from "@solidjs/router/fs"
import { Show } from "solid-js"

export const route = defineFileRoute("/projects/:slug")

export default function ProjectRoute(props: RouteProps<typeof route>) {
    const maybeProject = () => findById(siteContent.projects, props.params.slug)

    return (
        <Show when={maybeProject()} fallback={<ProjectNotFound />}>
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
