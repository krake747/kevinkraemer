import { announce } from "@ui-sdk/core"
import { createSignal, onCleanup, type Accessor } from "solid-js"

export const CONFIRM_RESET_MS = 1500

type CopyOutcome = { kind: "copied" } | { kind: "failed" }

type CopyStatus = "idle" | CopyOutcome["kind"]

type CopyFeedback = {
    copyLabel: Accessor<string>
    copy: (text: string) => Promise<CopyOutcome>
}

const COPY_LABEL_BY_STATUS = {
    idle: "copy",
    copied: "copied",
    failed: "failed",
} satisfies Record<CopyStatus, string>

const COPY_ANNOUNCEMENT_BY_OUTCOME = {
    copied: "Copied",
    failed: "Copy failed",
} satisfies Record<CopyOutcome["kind"], string>

export function createCopyFeedback(): CopyFeedback {
    const [status, setStatus] = createSignal<CopyStatus>("idle")
    let resetTimer: ReturnType<typeof setTimeout> | undefined
    let latestRequestId = 0

    onCleanup(() => clearTimeout(resetTimer))

    const copyLabel = () => COPY_LABEL_BY_STATUS[status()]

    const isLatestRequest = (requestId: number): boolean => {
        return requestId === latestRequestId
    }

    const resolveCopyRequest = (requestId: number, outcome: CopyOutcome): CopyOutcome => {
        if (!isLatestRequest(requestId)) {
            return outcome
        }
        setStatus(outcome.kind)
        announce(COPY_ANNOUNCEMENT_BY_OUTCOME[outcome.kind])
        clearTimeout(resetTimer)
        resetTimer = setTimeout(() => setStatus("idle"), CONFIRM_RESET_MS)

        return outcome
    }

    const copy = (textToCopy: string): Promise<CopyOutcome> => {
        const requestId = ++latestRequestId
        return Promise.resolve()
            .then(() => navigator.clipboard.writeText(textToCopy))
            .then(
                () => resolveCopyRequest(requestId, { kind: "copied" }),
                () => resolveCopyRequest(requestId, { kind: "failed" }),
            )
    }

    return { copyLabel, copy }
}
