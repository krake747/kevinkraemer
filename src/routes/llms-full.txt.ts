import { sortByDateDesc, sortByOrder } from "@core/content/model"
import type { LogEntry, Project } from "@core/content/model"
import { siteContent } from "@core/content/site-content"
import { catalogEntries } from "@core/site/catalog"
import { textResponse } from "@core/site/respond"
import { origin } from "@core/site/urls"

type CatalogPage = (typeof catalogEntries)[number]

const SORTED_LOGS = sortByDateDesc(siteContent.logs)
const SORTED_PROJECTS = sortByOrder(siteContent.projects)

function formatPageEntry(page: CatalogPage): string {
    return `- [${page.title}](${origin}${page.path}): ${page.description}`
}

function formatLogEntry(logEntry: LogEntry): string[] {
    const lines = [`## ${logEntry.title}`, "", `Date: ${logEntry.date}`, `URL: ${origin}/logs/${logEntry.id}`]
    if (logEntry.tags.length > 0) {
        lines.push(`Tags: ${logEntry.tags.join(", ")}`)
    }
    lines.push("", logEntry.description, "---", "", logEntry.body, "---", "")

    return lines
}

function yearLines(year: number | undefined): string[] {
    return year === undefined ? [] : [`Year: ${year}`]
}

function liveLines(liveUrl: string | undefined): string[] {
    return liveUrl === undefined ? [] : [`Live: ${liveUrl}`]
}

function repoLines(repoUrl: string | undefined): string[] {
    return repoUrl === undefined ? [] : [`Repo: ${repoUrl}`]
}

function decisionLines(decisions: Project["decisions"]): string[] {
    return decisions.length === 0
        ? []
        : ["", "### Key decisions", "", ...decisions.map((decision) => `- ${decision.title}: ${decision.reason}`)]
}

function implementationLines(implementation: Project["implementation"]): string[] {
    return implementation === undefined
        ? []
        : ["", "### Technical implementation", "", ...implementation.flatMap((paragraph) => [paragraph, ""])]
}

function tradeoffLines(tradeoffs: Project["tradeoffs"]): string[] {
    return tradeoffs.length === 0
        ? []
        : [
              "",
              "### Challenges and trade-offs",
              "",
              ...tradeoffs.map((tradeoff) => `- ${tradeoff.title}: ${tradeoff.reason}`),
          ]
}

function categoryLines(category: Project["category"]): string[] {
    return category === undefined ? [] : [`Category: ${category}`]
}

function projectHeader(project: Project): string[] {
    return [
        `## ${project.name}`,
        "",
        `URL: ${origin}/projects/${project.id}`,
        `Status: ${project.status}`,
        ...categoryLines(project.category),
    ]
}

function projectIntro(project: Project): string[] {
    return ["", project.tagline, "", "### Problem and point of view", "", project.problem]
}

function formatProjectEntry(project: Project): string[] {
    return [
        ...projectHeader(project),
        ...yearLines(project.year),
        `Stack: ${project.stack.join(", ")}`,
        `Role: ${project.role}`,
        ...liveLines(project.liveUrl),
        ...repoLines(project.repoUrl),
        ...projectIntro(project),
        ...decisionLines(project.decisions),
        ...implementationLines(project.implementation),
        ...tradeoffLines(project.tradeoffs),
        "---",
        "",
    ]
}

export function GET(): Response {
    const catalogPages = catalogEntries.filter((catalogEntry) => catalogEntry.type === "text/html")

    return textResponse(
        [
            "# Kevin Kraemer - Full Content Archive",
            "",
            `Site: ${origin}/`,
            "Author: Kevin Kraemer",
            "Description: Full-stack developer and former financial risk analyst based in Luxembourg",
            "",
            "---",
            "",
            "## Pages",
            "",
            ...catalogPages.map(formatPageEntry),
            "",
            "---",
            "",
            "## Logs",
            "",
            ...SORTED_LOGS.flatMap(formatLogEntry),
            "",
            "## Projects",
            "",
            ...SORTED_PROJECTS.flatMap(formatProjectEntry),
        ].join("\n"),
    )
}
