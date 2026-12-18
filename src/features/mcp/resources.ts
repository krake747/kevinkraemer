import type { PagePrint, TapePrint } from "@core/ask/tape"
import { canonicalUrlFor } from "@core/site/urls"

type McpResource = Pick<PagePrint, "title" | "description"> & {
    name: string
    uri: string
    mimeType: "text/markdown"
}

type McpResourceText = Pick<McpResource, "uri" | "mimeType"> & {
    text: string
}

function resourceBody(page: PagePrint): string {
    return `# ${page.title}\n\n${page.description}\n\n${page.content}\n\nCanonical: ${canonicalUrlFor(page.path)}\n`
}

function pagePrints(tapePrints: readonly TapePrint[]): PagePrint[] {
    return tapePrints.filter((print): print is PagePrint => print.kind === "page")
}

export function listResources(tapePrints: TapePrint[]): McpResource[] {
    return pagePrints(tapePrints).map((page) => ({
        name: page.path,
        uri: canonicalUrlFor(page.path),
        title: page.title,
        description: page.description,
        mimeType: "text/markdown",
    }))
}

export function readResource(tapePrints: TapePrint[], uri: string): McpResourceText | undefined {
    const page = pagePrints(tapePrints).find((print) => canonicalUrlFor(print.path) === uri)
    if (page === undefined) {
        return undefined
    }

    return { uri, mimeType: "text/markdown", text: resourceBody(page) }
}
