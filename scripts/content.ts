import { execSync } from "node:child_process"
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import type { BlockNode, InlineNode, MarkdownDocument } from "@tanstack/markdown"
import { renderHtml } from "@tanstack/markdown/html"
import { parseMarkdown } from "@tanstack/markdown/parser"
import { monthNames } from "@ui-sdk/core/date"
import GithubSlugger from "github-slugger"
import { renderToString } from "katex"
import * as v from "valibot"
import { parse as parseYaml } from "yaml"

import { namedFlows, type FlowName } from "../src/core/content/graphs.ts"
import type { GraphFlowSpec, LogTocEntry, Project, UsesItem, UsesSection } from "../src/core/content/model.ts"
import { prerenderPaths } from "../src/core/site/prerender-paths.ts"

const CONTENT_DIR = fileURLToPath(new URL("../content", import.meta.url))
const GENERATED_CONTENT_PATH = fileURLToPath(new URL("../src/generated/content.ts", import.meta.url))
const GENERATED_LAB_MATH_PATH = fileURLToPath(new URL("../src/generated/lab-math.ts", import.meta.url))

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

const graphBlock = /^:::graph-flow(\{[^}]*\})?[ \t]*\r?\n[\s\S]*?^:::[ \t]*$/gm
const graphAttribute = /([A-Za-z][\w-]*)="([^"]*)"/g
const graphMarker = "KKGRAPHSLOT"
const htmlComment = /<!--[\s\S]*?-->/g
const commentMarker = "KKHTMLCOMMENT"

function parseGraphDirective(block: string, fileName: string): GraphFlowSpec {
    const header = block.split("\n")[0] ?? ""
    const attributes: Record<string, string> = {}
    for (const match of header.matchAll(graphAttribute)) {
        const key = match[1]
        const value = match[2]
        if (key !== undefined && value !== undefined) {
            attributes[key] = value
        }
    }
    const title = attributes.title ?? "CHAIN"
    const flow = parseFlow(attributes.flow ?? "chain", fileName)
    const compare = attributes.compare
    if (compare === undefined) {
        return { kind: "single", title, flow }
    }
    const third = attributes.third
    return {
        kind: "compare",
        title,
        flow,
        compare: parseFlow(compare, fileName),
        ...(third === undefined ? {} : { third: parseFlow(third, fileName) }),
    }
}

function extractGraphDirectives(markdown: string, fileName: string): { markdown: string; graphs: GraphFlowSpec[] } {
    const graphs: GraphFlowSpec[] = []
    const stripped = markdown.replace(graphBlock, (block) => {
        const index = graphs.length
        graphs.push(parseGraphDirective(block, fileName))
        return `\n\n${graphMarker}${index}\n\n`
    })

    return { markdown: stripped, graphs }
}

function restoreGraphSlots(html: string, count: number): string {
    let restored = html
    for (let index = 0; index < count; index += 1) {
        restored = restored.replace(`<p>${graphMarker}${index}</p>`, `<div data-graph-slot="${index}"></div>`)
    }

    return restored
}

function extractHtmlComments(markdown: string): { markdown: string; comments: string[] } {
    const comments: string[] = []
    const stripped = markdown.replace(htmlComment, (comment) => {
        const index = comments.length
        comments.push(comment)
        return `\n\n${commentMarker}${index}\n\n`
    })

    return { markdown: stripped, comments }
}

function restoreHtmlComments(html: string, comments: string[]): string {
    let restored = html
    for (let index = 0; index < comments.length; index += 1) {
        const comment = comments[index] ?? ""
        restored = restored.replace(`<p>${commentMarker}${index}</p>`, () => comment)
    }

    return restored
}

const smartOpeners = new Set([" ", "\t", "\n", "(", "[", "{", "\u2013", "\u2014"])

function isSmartOpener(char: string): boolean {
    return smartOpeners.has(char)
}

function isWordChar(char: string | undefined): boolean {
    return char !== undefined && /[\p{L}\p{N}]/u.test(char)
}

function smartenText(value: string): string {
    const dashed = value.replaceAll("---", "\u2014").replaceAll("--", "\u2013")
    let result = ""
    for (let index = 0; index < dashed.length; index += 1) {
        const char = dashed[index] ?? ""
        const previous = index === 0 ? " " : (dashed[index - 1] ?? " ")
        if (char === '"') {
            result += isSmartOpener(previous) ? "\u201c" : "\u201d"
        } else if (char === "'") {
            const next = dashed[index + 1]
            if (!isWordChar(previous) && isWordChar(next)) {
                result += "\u2018"
            } else {
                result += "\u2019"
            }
        } else {
            result += char
        }
    }

    return result
}

function smartenInline(nodes: InlineNode[]): void {
    for (const node of nodes) {
        if (node.type === "text") {
            node.value = smartenText(node.value)
        } else if (
            node.type === "strong" ||
            node.type === "emphasis" ||
            node.type === "strike" ||
            node.type === "link"
        ) {
            smartenInline(node.children)
        }
    }
}

function smartenBlocks(nodes: BlockNode[]): void {
    for (const node of nodes) {
        if (node.type === "heading" || node.type === "paragraph") {
            smartenInline(node.children)
        } else if (node.type === "blockquote") {
            smartenBlocks(node.children)
        } else if (node.type === "list") {
            for (const item of node.items) {
                smartenBlocks(item.children)
            }
        } else if (node.type === "table") {
            for (const cell of [...node.header, ...node.rows.flat()]) {
                smartenInline(cell.children)
            }
        }
    }
}

function smartenDocument(document: MarkdownDocument): void {
    smartenBlocks(document.children)
}

function inlineText(node: InlineNode): string {
    if (node.type === "text" || node.type === "inlineCode") {
        return node.value
    }
    if (node.type === "image") {
        return node.alt
    }
    if (node.type === "strong" || node.type === "emphasis" || node.type === "strike" || node.type === "link") {
        return node.children.map(inlineText).join("")
    }

    return ""
}

function collectToc(document: MarkdownDocument, toc: LogTocEntry[]): void {
    for (const node of document.children) {
        if (node.type === "heading" && node.depth === 2 && node.id !== undefined) {
            const text = node.children.map(inlineText).join("").trim()
            if (text.length > 0) {
                toc.push({ id: node.id, text })
            }
        }
    }
}

function renderMarkdown(
    markdown: string,
    fileName: string,
): { html: string; graphs: GraphFlowSpec[]; toc: LogTocEntry[]; frontmatter: string } {
    const toc: LogTocEntry[] = []
    const slugger = new GithubSlugger()
    const prepared = extractGraphDirectives(markdown, fileName)
    const withComments = extractHtmlComments(prepared.markdown)
    const document = parseMarkdown(withComments.markdown, {
        headingIds: (text) => slugger.slug(text.trim()),
    })
    smartenDocument(document)
    collectToc(document, toc)
    const frontmatter = document.frontmatter
    if (frontmatter === undefined) {
        throw new Error(`${fileName}: markdown document has no frontmatter`)
    }
    const html = restoreHtmlComments(
        restoreGraphSlots(renderHtml(document), prepared.graphs.length),
        withComments.comments,
    )

    return { html: html === "" ? html : `${html}\n`, graphs: prepared.graphs, toc, frontmatter }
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

const labMath = {
    prospectSum: renderToString("V = \\sum_{i=1}^n \\pi(p_i) v(x_i)", {
        displayMode: true,
        throwOnError: false,
    }),
    valueGain: renderToString("v(x) = x^{\\alpha}", { throwOnError: false }),
    valueLoss: renderToString("v(x) = -\\lambda(-x)^{\\beta}", { throwOnError: false }),
}

await mkdir(fileURLToPath(new URL("../src/generated/", import.meta.url)), { recursive: true })
await writeFile(
    GENERATED_LAB_MATH_PATH,
    `type LabMath = {
    prospectSum: string
    valueGain: string
    valueLoss: string
}

export const labMath = ${JSON.stringify(labMath, null, 4)} satisfies LabMath
`,
)
await writeFile(
    GENERATED_CONTENT_PATH,
    `import type { ContentBundle } from "@core/content/model"\n\nexport const content = ${JSON.stringify(content, null, 4)} satisfies ContentBundle\n`,
)
console.log(
    `content: ${content.logs.length} log entries, ${content.about.length} about, ${content.background.length} background, ${content.experience.length} experience, ${content.uses.length} uses, ${content.credits.length} credits, ${content.projects.length} projects`,
)
