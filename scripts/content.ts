import { execSync } from "node:child_process"
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { monthNames } from "@ui-sdk/core/date"
import GithubSlugger from "github-slugger"
import { defineHastPlugin, defineMdastPlugin, markdownToHtml } from "satteri"
import * as v from "valibot"
import { parse as parseYaml } from "yaml"

import { namedFlows, type FlowName } from "../src/core/content/graphs.ts"
import type { GraphFlowSpec, LogTocEntry, Project, UsesItem, UsesSection } from "../src/core/content/model.ts"
import { prerenderPaths } from "../src/core/site/prerender-paths.ts"

const CONTENT_DIR = fileURLToPath(new URL("../content", import.meta.url))
const GENERATED_CONTENT_PATH = fileURLToPath(new URL("../src/generated/content.ts", import.meta.url))

import { validateNoteLinks } from "../src/core/content/background-notes.ts"
import {
    AboutSchema,
    BackgroundNoteSchema,
    CONTENT_BUNDLE_VERSION,
    ExperienceSchema,
    LogEntrySchema,
    ProjectSchema,
    UsesSchema,
} from "../src/core/content/content-intake.ts"

function isFlowName(candidate: string): candidate is FlowName {
    return Object.hasOwn(namedFlows, candidate)
}

function parseFlow(flowName: string, fileName: string): FlowName {
    if (isFlowName(flowName)) {
        return flowName
    }
    throw new Error(`${fileName}: unknown graph flow "${flowName}"`)
}

function parseFrontmatter(frontmatterText: string, fileName: string): unknown {
    const parsed = parseYaml(frontmatterText)
    if (typeof parsed !== "object" || parsed === null) {
        throw new Error(`${fileName}: frontmatter is not a mapping`)
    }
    return parsed
}

function validate<T>(schema: v.GenericSchema<unknown, T>, candidate: unknown, fileName: string): T {
    const result = v.safeParse(schema, candidate)
    if (!result.success) {
        throw new Error(`${fileName}: ${v.summarize(result.issues)}`)
    }
    return result.output
}

function readFiles(dir: string, extension: string): Promise<string[]> {
    return readdir(join(CONTENT_DIR, dir)).then((files) => files.filter((file) => file.endsWith(extension)))
}

function renderMarkdown(
    markdown: string,
    fileName: string,
): { html: string; graphs: GraphFlowSpec[]; toc: LogTocEntry[]; frontmatter: string } {
    const graphs: GraphFlowSpec[] = []
    const toc: LogTocEntry[] = []
    const slugger = new GithubSlugger()

    const markdownResult = markdownToHtml(markdown, {
        features: { gfm: true, directive: true, math: true, headingAttributes: true, smartPunctuation: true },
        mdastPlugins: [
            defineMdastPlugin({
                name: "graph-flow",
                containerDirective(node, ctx) {
                    if (node.name !== "graph-flow") {
                        return
                    }
                    const attributes = node.attributes ?? {}
                    const title = attributes.title ?? "CHAIN"
                    const flow = parseFlow(attributes.flow ?? "chain", fileName)
                    const compareFlowName = attributes.compare ?? undefined
                    const thirdFlowName = attributes.third ?? undefined
                    const index = graphs.length
                    if (compareFlowName === undefined) {
                        graphs.push({ kind: "single", title, flow })
                    } else {
                        graphs.push({
                            kind: "compare",
                            title,
                            flow,
                            compare: parseFlow(compareFlowName, fileName),
                            ...(thirdFlowName === undefined ? {} : { third: parseFlow(thirdFlowName, fileName) }),
                        })
                    }
                    ctx.replaceNode(node, { type: "html", value: `<div data-graph-slot="${index}"></div>` })
                },
            }),
        ],
        hastPlugins: [
            defineHastPlugin({
                name: "heading-ids",
                element: {
                    filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
                    visit(node, ctx) {
                        const text = ctx.textContent(node)
                        const id = slugger.slug(text)
                        ctx.setProperty(node, "id", id)
                        if (node.tagName === "h2") {
                            const trimmed = text.trim()
                            if (trimmed.length > 0) {
                                toc.push({ id, text: trimmed })
                            }
                        }
                    },
                },
            }),
        ],
    })

    const frontmatter = markdownResult.frontmatter
    if (frontmatter === null) {
        throw new Error("markdown document has no frontmatter")
    }
    return { html: markdownResult.html, graphs, toc, frontmatter: frontmatter.value }
}

function extractBody(markdown: string, fileName: string): string {
    const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(markdown)
    if (match === null) {
        throw new Error(`${fileName}: missing frontmatter delimiters`)
    }
    return markdown.slice(match[0].length).trim()
}

async function loadMarkdown<T extends object>(dir: string, schema: v.GenericSchema<unknown, T>) {
    const files = await readFiles(dir, ".md")
    const loadedEntries = []

    for (const fileName of files.toSorted()) {
        const markdown = await readFile(join(CONTENT_DIR, dir, fileName), "utf8")
        const rendered = renderMarkdown(markdown, fileName)
        const frontmatter = validate(schema, parseFrontmatter(rendered.frontmatter, fileName), fileName)
        loadedEntries.push({
            id: fileName.replace(/^\d{4}-\d{2}-\d{2}-/, "").replace(/\.md$/, ""),
            body: extractBody(markdown, fileName),
            html: rendered.html,
            graphs: rendered.graphs,
            toc: rendered.toc,
            frontmatter,
        })
    }

    return loadedEntries
}

async function loadLogs() {
    const entries = await loadMarkdown("logs", LogEntrySchema)
    return entries.map(({ id, body, html, graphs, toc, frontmatter }) => ({
        id,
        title: frontmatter.title,
        description: frontmatter.description,
        date: new Date(frontmatter.date).toISOString(),
        tags: frontmatter.tags,
        body,
        html,
        graphs,
        toc,
    }))
}

async function loadAbout() {
    const entries = await loadMarkdown("about", AboutSchema)
    return entries.map(({ id, html, graphs, frontmatter }) => ({
        id,
        title: frontmatter.title,
        order: frontmatter.order,
        html,
        graphs,
    }))
}

async function loadBackground() {
    const entries = await loadMarkdown("background", BackgroundNoteSchema)
    const notes = entries.map(({ id, body, html, frontmatter }) => ({
        id,
        title: frontmatter.title,
        description: frontmatter.description,
        visibility: frontmatter.visibility,
        order: frontmatter.order,
        tags: frontmatter.tags,
        links: frontmatter.links,
        body,
        html,
    }))
    const errors = validateNoteLinks(notes)
    if (errors.length > 0) {
        throw new Error(`content/background: ${errors.join("; ")}`)
    }
    return notes
}

async function loadJson<T>(dir: string, schema: v.GenericSchema<unknown, T>) {
    const files = await readFiles(dir, ".json")
    const loadedEntries = []

    for (const fileName of files) {
        const jsonText = await readFile(join(CONTENT_DIR, dir, fileName), "utf8")
        const validated = validate(schema, JSON.parse(jsonText), fileName)
        loadedEntries.push({ id: fileName.replace(/\.json$/, ""), ...validated })
    }

    return loadedEntries
}

async function loadProjects() {
    const entries = await loadMarkdown("projects", ProjectSchema)
    return entries.map(({ id, html, graphs, frontmatter }) => ({
        id,
        ...frontmatter,
        html,
        graphs,
    }))
}

type UsesFile = v.InferOutput<typeof UsesSchema>

function toUsesItem(rawItem: UsesFile["groups"][number]["items"][number]): UsesItem {
    if (rawItem.href === undefined) {
        return { kind: "text", name: rawItem.name, note: rawItem.note }
    }
    if (rawItem.ariaLabel === undefined) {
        return { kind: "link", name: rawItem.name, href: rawItem.href, note: rawItem.note }
    }
    return { kind: "link", name: rawItem.name, href: rawItem.href, note: rawItem.note, ariaLabel: rawItem.ariaLabel }
}

function toUsesSection(rawSection: UsesFile & { id: string }): UsesSection & { id: string } {
    return {
        ...rawSection,
        groups: rawSection.groups.map((group) => ({ ...group, items: group.items.map(toUsesItem) })),
    }
}

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url))

function readUsesUpdated(): string {
    const override = process.env.USES_UPDATED?.trim()
    if (override !== undefined && override !== "") {
        return override
    }
    const isoDate = execSync('git log -1 --format="%ci" -- content/uses', {
        encoding: "utf-8",
        cwd: REPO_ROOT,
    }).trim()
    const dateOnly = isoDate.split(" ")[0] ?? ""
    return dateOnly === "" ? new Date().toISOString().slice(0, 10) : dateOnly
}

function readCvUpdated(): string {
    const override = process.env.CV_UPDATED?.trim()
    if (override !== undefined && override !== "") {
        return override
    }
    const isoDate = execSync('git log -1 --format="%ci" -- src/features/cv/', {
        encoding: "utf-8",
        cwd: REPO_ROOT,
    }).trim()
    const dateOnly = isoDate.split(" ")[0] ?? ""
    const [year, month, day] = dateOnly.split("-")
    if (year === undefined || month === undefined || day === undefined) {
        throw new Error("unexpected git date format for CV updated stamp")
    }
    const months = monthNames("en-US", "short")
    const monthName = months[Number.parseInt(month, 10) - 1]
    if (monthName === undefined) {
        throw new Error("unexpected git month for CV updated stamp")
    }
    return `${monthName} ${day}, ${year}`
}

const logs = await loadLogs()
const rawProjects = await loadProjects()
const routeCount = String(prerenderPaths({ logs, projects: rawProjects }).length)
const projects: Project[] = rawProjects.map((project) => {
    const figure = project.figure
    if (figure === undefined || figure.source !== "prerender-routes") {
        return { ...project, figure }
    }
    return { ...project, figure: { ...figure, value: routeCount } }
})

const content = {
    meta: {
        version: CONTENT_BUNDLE_VERSION,
        cvUpdated: readCvUpdated(),
        usesUpdated: readUsesUpdated(),
        buildDate: new Date().toISOString().slice(0, 10),
        buildYear: new Date().getFullYear(),
    },
    logs,
    about: await loadAbout(),
    background: await loadBackground(),
    experience: await loadJson("experience", ExperienceSchema),
    uses: (await loadJson("uses", UsesSchema)).map(toUsesSection),
    credits: (await loadJson("credits", UsesSchema)).map(toUsesSection),
    projects,
}

await mkdir(fileURLToPath(new URL("../src/generated/", import.meta.url)), { recursive: true })
await writeFile(
    GENERATED_CONTENT_PATH,
    `import type { ContentBundle } from "@core/content/model"\n\nexport const content = ${JSON.stringify(content, null, 4)} satisfies ContentBundle\n`,
)
console.log(
    `content: ${content.logs.length} log entries, ${content.about.length} about, ${content.background.length} background, ${content.experience.length} experience, ${content.uses.length} uses, ${content.credits.length} credits, ${content.projects.length} projects`,
)
