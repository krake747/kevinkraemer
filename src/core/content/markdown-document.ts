import type { LogEntry } from "@core/content/model"
import { originFor } from "@core/site/origin"
import { toDateOnly } from "@core/time/date"

const graphBlock = /^:::graph-flow(?:\{[^}]*\})?[ \t]*\r?\n[\s\S]*?^:::[ \t]*$/gm
const fenceLine = /^[ \t]*(?:```|~~~)/
const codeSpan = /(`+[^`]*`+)/
const rootLink = /\]\((\/[^)\s]*)\)/g

export function buildLogEntryMarkdown(entry: LogEntry, baseUrl: string): string {
    const origin = originFor(baseUrl)
    const frontmatter = `---\ntitle: ${JSON.stringify(entry.title)}\ndescription: ${JSON.stringify(entry.description)}\ndate: ${toDateOnly(entry.date)}\ntags: ${JSON.stringify(entry.tags)}\ncanonical: ${origin}/logs/${entry.id}\n---`
    return `${frontmatter}\n\n${absolutizeLinks(stripGraphDirectives(entry.body), origin)}\n`
}

export function stripGraphDirectives(markdown: string): string {
    return markdown
        .replace(graphBlock, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
}

type FenceState = { inFence: boolean; lines: string[] }

function absolutizeLine(line: string, origin: string): string {
    return line
        .split(codeSpan)
        .map((segment, index) => (index % 2 === 0 ? absolutizeSegment(segment, origin) : segment))
        .join("")
}

function stepLine(origin: string): (state: FenceState, line: string) => FenceState {
    return (state, line) => {
        if (fenceLine.test(line)) {
            return { inFence: !state.inFence, lines: [...state.lines, line] }
        }
        if (state.inFence) {
            return { inFence: state.inFence, lines: [...state.lines, line] }
        }

        return { inFence: state.inFence, lines: [...state.lines, absolutizeLine(line, origin)] }
    }
}

export function absolutizeLinks(markdown: string, baseUrl: string): string {
    const origin = originFor(baseUrl)
    const { lines } = markdown.split("\n").reduce<FenceState>(stepLine(origin), { inFence: false, lines: [] })
    return lines.join("\n")
}

function absolutizeSegment(segment: string, origin: string): string {
    return segment.replace(rootLink, (_, relativePath: string) => `](${origin}${relativePath})`)
}
