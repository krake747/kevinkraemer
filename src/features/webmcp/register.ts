import type { LogEntry } from "@core/content/model"
import { webMcpTools, type Navigate, type WebMcpTool } from "@features/webmcp/tools"

type ModelContext = {
    registerTool(tool: WebMcpTool, options?: { signal?: AbortSignal }): Promise<void> | void
}

export function registerWebMcpTools(entries: readonly LogEntry[], navigate: Navigate, signal: AbortSignal): void {
    const modelContext = browserModelContext()
    if (modelContext === undefined) {
        return
    }
    for (const tool of webMcpTools(entries, navigate)) {
        void Promise.resolve(modelContext.registerTool(tool, { signal })).catch((error: unknown) => {
            console.error(`Failed to register the WebMCP tool "${tool.name}".`, error)
        })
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
