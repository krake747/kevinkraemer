import { sortByOrder, type Project } from "@core/content/model"
import {
    EmptyRegister,
    EmptyRegisterTitle,
    FeaturedRow,
    RegisterRowDescription,
    RegisterRowMeta,
    RegisterRowTitle,
} from "@pattern/register"
import { Badge } from "@ui/badge"
import { For, Show, createMemo, type VoidProps } from "solid-js"

function ProjectStatus(props: VoidProps<{ project: Project }>) {
    return (
        <>
            <Show when={props.project.category}>{(category) => <span>{category()}</span>}</Show>
            <span>{props.project.status}</span>
            <Show when={props.project.year}>{(year) => <span>{year()}</span>}</Show>
        </>
    )
}

function CompactProjectRow(props: VoidProps<{ project: Project }>) {
    const titleId = () => `project-${props.project.id}-title`
    return (
        <li class="border-t border-kk-line/80">
            <a
                href={`/projects/${props.project.id}`}
                preload="viewport"
                aria-labelledby={titleId()}
                class="group flex min-w-0 flex-1 py-5"
            >
                <span class="min-w-0 flex-1">
                    <RegisterRowTitle id={titleId()}>{props.project.name}</RegisterRowTitle>
                    <RegisterRowDescription lines={1}>{props.project.tagline}</RegisterRowDescription>
                    <RegisterRowMeta class="gap-x-3">
                        <ProjectStatus project={props.project} />
                    </RegisterRowMeta>
                </span>
            </a>
        </li>
    )
}

export function ProjectList(props: VoidProps<{ projects: Project[] }>) {
    const ordered = createMemo(() => sortByOrder(props.projects))
    const featured = createMemo(() => ordered().filter((project) => project.featured))
    const rest = createMemo(() => ordered().filter((project) => !project.featured))
    return (
        <div class="flex flex-col gap-12">
            <Show
                when={ordered().length > 0}
                fallback={
                    <EmptyRegister size="spacious">
                        <EmptyRegisterTitle>No case files yet.</EmptyRegisterTitle>
                    </EmptyRegister>
                }
            >
                <Show when={featured().length > 0}>
                    <section aria-label="Featured case files" class="animate-rise">
                        <ul class="m-0 flex list-none flex-col p-0">
                            <For each={featured()}>
                                {(project) => (
                                    <FeaturedRow
                                        href={`/projects/${project.id}`}
                                        title={project.name}
                                        meta={[
                                            ...(project.category ? [project.category] : []),
                                            project.status,
                                            ...(project.year ? [String(project.year)] : []),
                                        ]}
                                        figure={project.figure}
                                        tagline={project.tagline}
                                    >
                                        <p class="font-mono text-xs/relaxed text-stone-600 dark:text-stone-400">
                                            {project.role}
                                        </p>
                                        <ul aria-label="Stack" class="m-0 flex list-none flex-wrap gap-1.5 p-0">
                                            <For each={project.stack}>
                                                {(tech) => (
                                                    <li>
                                                        <Badge>{tech}</Badge>
                                                    </li>
                                                )}
                                            </For>
                                        </ul>
                                    </FeaturedRow>
                                )}
                            </For>
                        </ul>
                    </section>
                </Show>
                <Show when={rest().length > 0}>
                    <section aria-label="All case files" class="animate-rise">
                        <ul class="m-0 flex list-none flex-col p-0">
                            <For each={rest()}>{(project) => <CompactProjectRow project={project} />}</For>
                        </ul>
                    </section>
                </Show>
            </Show>
        </div>
    )
}
