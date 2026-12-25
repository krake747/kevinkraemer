import { sortByOrder, type Project } from "@core/content/model"
import {
    EmptyRegister,
    EmptyRegisterTitle,
    RegisterRowDescription,
    RegisterRowMeta,
    RegisterRowTitle,
} from "@pattern/register"
import { Anchor } from "@ui/anchor"
import { Badge } from "@ui/badge"
import { ChevronRightIcon } from "@ui/icon"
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

function FeaturedProject(props: VoidProps<{ project: Project }>) {
    return (
        <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
            <div class="flex flex-col gap-4 md:w-60 md:shrink-0">
                <div class="flex flex-col gap-2">
                    <Anchor
                        href={`/projects/${props.project.id}`}
                        preload="viewport"
                        variant="muted"
                        size="2xl"
                        class="w-fit after:absolute after:inset-0 after:content-[''] group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400"
                    >
                        <span class="inline-block transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
                            {props.project.name}
                        </span>
                    </Anchor>
                    <p class="flex flex-wrap items-center gap-x-3 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                        <ProjectStatus project={props.project} />
                        <span aria-hidden="true" class="inline-block size-2 bg-emerald-500/70" />
                    </p>
                </div>
                <Show when={props.project.figure}>
                    {(figure) => (
                        <p class="flex flex-col gap-1 font-mono tabular-nums">
                            <span class="text-3xl text-stone-900 dark:text-stone-100">{figure().value}</span>
                            <span class="text-xs text-stone-600 dark:text-stone-400">{figure().label}</span>
                        </p>
                    )}
                </Show>
            </div>
            <div class="flex flex-col gap-4 md:min-w-0 md:flex-1">
                <p class="max-w-prose font-sans text-base/relaxed text-stone-700 dark:text-stone-300">
                    {props.project.tagline}
                </p>
                <p class="font-mono text-xs/relaxed text-stone-600 dark:text-stone-400">{props.project.role}</p>
                <ul aria-label="Stack" class="m-0 flex list-none flex-wrap gap-1.5 p-0">
                    <For each={props.project.stack}>
                        {(tech) => (
                            <li>
                                <Badge>{tech}</Badge>
                            </li>
                        )}
                    </For>
                </ul>
            </div>
            <ChevronRightIcon class="pointer-events-none absolute top-11 right-0 size-4 shrink-0 text-stone-500 transition-colors duration-150 ease-out-quart md:static md:self-center dark:text-stone-400 group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400" />
        </li>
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
                            <For each={featured()}>{(project) => <FeaturedProject project={project} />}</For>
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
