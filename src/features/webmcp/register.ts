import type { LogEntry } from "@core/content/model"
import { webMcpTools, type Navigate, type WebMcpTool, type WebMcpToolOptions } from "@features/webmcp/tools"

type ModelContext = {
    registerTool(tool: WebMcpTool, options?: { signal?: AbortSignal }): Promise<void> | void
    waitForToolsUntil?: (promise: Promise<unknown>) => void
}

export function registerWebMcpTools(entries: readonly LogEntry[], navigate: Navigate, signal: AbortSignal): void {
    const modelContext = browserModelContext()
    if (modelContext === undefined) {
        return
    }
    const toolOptions: WebMcpToolOptions = {
        currentPath: typeof location === "undefined" ? undefined : location.pathname,
        signal,
    }
    const registrations = webMcpTools(entries, navigate, toolOptions).map((tool) =>
        Promise.resolve(modelContext.registerTool(tool, { signal })).catch((error: unknown) => {
            console.error(`Failed to register the WebMCP tool "${tool.name}".`, error)
        }),
    )
    if (typeof modelContext.waitForToolsUntil === "function") {
        modelContext.waitForToolsUntil(Promise.allSettled(registrations))
    }
}

function browserModelContext(): ModelContext | undefined {
    return scopeModelContext(document) ?? scopeModelContext(navigator)
}

function scopeModelContext(hostObject: object): ModelContext | undefined {
    if (!("modelContext" in hostObject)) {
        return undefined
    }

    return isModelContext(hostObject.modelContext) ? hostObject.modelContext : undefined
}

function isModelContext(candidate: unknown): candidate is ModelContext {
    return (
        typeof candidate === "object" &&
        candidate !== null &&
        "registerTool" in candidate &&
        typeof candidate.registerTool === "function"
    )
}
