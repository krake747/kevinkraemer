import type { Ask } from "@core/ask/create-ask"
import { askProblem } from "@core/ask/problem"
import type { AskRequestInput } from "@core/ask/request"

type ToolText = {
    type: "text"
    text: string
}

export type McpAskToolResult = {
    content: ToolText[]
    isError?: boolean
}

function toolText(textContent: string): ToolText {
    return { type: "text", text: textContent }
}

export function createMcpAskTool(ask: Ask) {
    return async (askInput: AskRequestInput, abortSignal: AbortSignal): Promise<McpAskToolResult> => {
        const result = await ask(askInput, abortSignal)
        return result.match({
            ok: (answer) => ({ content: [toolText(JSON.stringify(answer))] }),
            err: (error) => ({ content: [toolText(askProblem(error).detail)], isError: true }),
        })
    }
}
