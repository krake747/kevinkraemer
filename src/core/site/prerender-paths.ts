import type { LogEntry, Project } from "@core/content/model"

const PRERENDER_STATIC_PATHS = [
    "/",
    "/about",
    "/career",
    "/uses",
    "/contact",
    "/privacy",
    "/developers",
    "/credits",
    "/projects",
    "/logs",
    "/labs",
    "/labs/prospect-theory",
    "/labs/narrow-framing",
    "/labs/price-paths",
    "/search",
    "/scalar",
    "/ama",
    "/ds",
    "/ds/color",
    "/ds/typography",
    "/ds/surfaces",
    "/ds/badge",
    "/ds/button",
    "/ds/code",
    "/ds/code-block",
    "/ds/command",
    "/ds/decor-mark",
    "/ds/icon",
    "/ds/kbd",
    "/ds/anchor",
    "/ds/input",
    "/ds/slider",
    "/ds/toggle",
] as const

type PathContent = {
    logs: Pick<LogEntry, "id">[]
    projects: Pick<Project, "id">[]
}

export function prerenderPaths(pathContent: PathContent): string[] {
    return [
        ...PRERENDER_STATIC_PATHS,
        ...pathContent.logs.map((entry) => `/logs/${entry.id}`),
        ...pathContent.projects.map((project) => `/projects/${project.id}`),
    ]
}

export function sitemapPaths(pathContent: PathContent): string[] {
    return prerenderPaths(pathContent)
        .filter((path) => path !== "/search")
        .toSorted()
}
