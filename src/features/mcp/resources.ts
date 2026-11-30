import type { TapePrint } from "@core/ask/tape"
import { canonicalUrlFor } from "@core/site/urls"

export type McpResource = Pick<TapePrint, "title" | "description"> & {
    name: string
    uri: string
    mimeType: "text/markdown"
}

export type McpResourceText = Pick<McpResource, "uri" | "mimeType"> & {
    text: string
}

function resourceBody(page: TapePrint): string {
    return `# ${page.title}\n\n${page.description}\n\n${page.content}\n\nCanonical: ${canonicalUrlFor(page.path)}\n`
}

export function listResources(prints: TapePrint[]): McpResource[] {
    return prints.map((page) => ({
        name: page.path,
        uri: canonicalUrlFor(page.path),
        title: page.title,
        description: page.description,
        mimeType: "text/markdown",
    }))
}

export function readResource(prints: TapePrint[], uri: string): McpResourceText | undefined {
    const page = prints.find((candidate) => canonicalUrlFor(candidate.path) === uri)
    if (page === undefined) {
        return undefined
    }
    return { uri, mimeType: "text/markdown", text: resourceBody(page) }
}
