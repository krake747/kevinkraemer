import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { buildTape, TAPE_VERSION, type TapePrint } from "@core/ask/tape"
import { siteContent } from "@core/content/site-content"
import { labsText, prospectTheoryText } from "@core/lab/article-content"
import { catalogEntries } from "@core/site/catalog"
import { site } from "@core/site/site-meta"
import { LABS } from "@features/lab/registry"

const root = fileURLToPath(new URL("../", import.meta.url))
const outputPath = join(root, "src/generated/tape.ts")

const sourceRoots = [
    "content",
    "src/core/lab/article-content.ts",
    "src/core/site/catalog.ts",
    "src/core/site/endpoints.ts",
    "src/core/site/site-meta.ts",
    "src/features/command-palette/palette-commands.ts",
    "src/features/lab/registry.ts",
]

function walkFiles(target: string): string[] {
    const absolute = join(root, target)
    const stat = statSync(absolute, { throwIfNoEntry: false })
    if (stat === undefined) {
        return []
    }
    if (stat.isFile()) {
        return [target]
    }
    const collectedFiles: string[] = []
    for (const dirent of readdirSync(absolute, { withFileTypes: true })) {
        const child = join(target, dirent.name)
        if (dirent.isDirectory()) {
            collectedFiles.push(...walkFiles(child))
        } else if (dirent.isFile()) {
            collectedFiles.push(child)
        }
    }
    return collectedFiles
}

function sourceHash(): string {
    const files = sourceRoots.flatMap((sourceRoot) => walkFiles(sourceRoot))
    files.sort()
    const hash = createHash("sha256")
    for (const filePath of files) {
        hash.update(filePath)
        hash.update(readFileSync(join(root, filePath)))
    }
    return hash.digest("hex")
}

function readMarkdownBody(filePath: string): string {
    const fileText = readFileSync(join(root, filePath), "utf8")
    return fileText.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "").trim()
}

function joinMarkdown(markdownFiles: string[]): string {
    return markdownFiles
        .map((filePath) => {
            const slug = filePath.split("/").at(-1)?.replace(/\.md$/, "") ?? filePath
            return `# ${slug}\n\n${readMarkdownBody(filePath)}`
        })
        .join("\n\n---\n\n")
}

function joinData(dataFiles: string[]): string {
    return dataFiles.map((filePath) => readFileSync(join(root, filePath), "utf8").trim()).join("\n\n")
}

const staticContent: Record<string, string> = {
    "/contact": `Email: ${site.email}. GitHub: github.com/krake747. LinkedIn: linkedin.com/in/kkraemer/.
Based in Luxembourg (CET), replies in about two business days, open to roles and collaborations.`,
    "/privacy": `No analytics, no tracking, no cookies. The site is static output served by Cloudflare Workers, which records request logs.
localStorage stores only the theme preference (light or dark). No personal data is collected or sold.`,
    "/developers": `Machine-readable endpoints: llms.txt (site index), llms-full.txt (every log entry), openapi.json (OpenAPI),
.well-known/api-catalog (RFC 9264 linkset), rss.xml, sitemap. Every page also serves markdown for Accept: text/markdown
and a typed JSON descriptor for Accept: application/json.`,
    "/credits": `Colophon: the site is one Solid app prerendered to static pages, styled with Tailwind CSS, schemas with Valibot,
search with Pagefind, hosted on Cloudflare Workers with /ask and /mcp as worker routes. Ask triages through Jev System One and answers
with OpenAI from published pages, storing nothing.`,
}

function loadContentForPath(path: string): string {
    if (path === "/logs") {
        return joinMarkdown(
            walkFiles("content/logs")
                .filter((filePath) => filePath.endsWith(".md"))
                .toSorted()
                .toReversed(),
        )
    }
    if (path === "/about") {
        return joinMarkdown(
            ["intro.md", "current-role.md", "philosophy.md", "elsewhere.md"].map((name) => `content/about/${name}`),
        )
    }
    if (path === "/career") {
        return joinData(
            walkFiles("content/experience")
                .filter((filePath) => filePath.endsWith(".json"))
                .toSorted(),
        )
    }
    if (path === "/labs") {
        return labsText(LABS)
    }
    if (path === "/labs/prospect-theory") {
        return prospectTheoryText()
    }
    const staticPageContent = staticContent[path]
    if (staticPageContent !== undefined) {
        return staticPageContent
    }
    if (path === "/uses") {
        return joinData(
            walkFiles("content/uses")
                .filter((filePath) => filePath.endsWith(".json"))
                .toSorted(),
        )
    }
    return ""
}

const tapePrints: TapePrint[] = [
    ...buildTape(loadContentForPath)(catalogEntries),
    ...siteContent.logs.map((logEntry) => ({
        kind: "page" as const,
        path: `/logs/${logEntry.id}`,
        title: logEntry.title,
        description: logEntry.description,
        content: logEntry.body === "" ? logEntry.description : logEntry.body,
    })),
]

await mkdir(fileURLToPath(new URL("../src/generated/", import.meta.url)), { recursive: true })
await writeFile(
    outputPath,
    `import type { TapeFile } from "@core/ask/tape"\n\nexport const tape = ${JSON.stringify(
        { version: TAPE_VERSION, sourceHash: sourceHash(), prints: tapePrints },
        null,
        4,
    )} satisfies TapeFile\n`,
)
console.log(`tape: ${tapePrints.length} prints`)
