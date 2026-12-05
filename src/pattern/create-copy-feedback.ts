import { createCopyToClipboard } from "@solid-primitives/clipboard"
import { announce } from "@ui-sdk/core"
import type { Accessor } from "solid-js"

export const CONFIRM_RESET_MS = 1500

type CopyOutcome = { kind: "copied" } | { kind: "failed" }

type CopyFeedback = {
    copyLabel: Accessor<string>
    copy: (text: string) => Promise<CopyOutcome>
}

const COPY_LABEL_BY_STATUS = {
    idle: "copy",
    copied: "copied",
    error: "failed",
} satisfies Record<"idle" | "copied" | "error", string>

export function createCopyFeedback(): CopyFeedback {
    const clipboard = createCopyToClipboard({
        resetAfter: CONFIRM_RESET_MS,
        onCopied: () => announce("Copied"),
        onError: () => announce("Copy failed"),
    })
    const copyLabel = () => COPY_LABEL_BY_STATUS[clipboard.status()]

    const copy = async (textToCopy: string): Promise<CopyOutcome> => {
        const copied = await clipboard.copy(textToCopy)

        return { kind: copied ? "copied" : "failed" }
    }

    return { copyLabel, copy }
}
