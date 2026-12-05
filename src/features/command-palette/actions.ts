import { site } from "@core/site/site-meta"
import { CV_PDF_PATH } from "@core/site/urls"
import type { CommandPaletteActionId } from "@features/command-palette/commands"
import { writeClipboard } from "@solid-primitives/clipboard"
import { announce } from "@ui-sdk/core"

type CommandPaletteActionDependencies = {
    scheme: "light" | "dark"
    setScheme: (scheme: "light" | "dark" | "system") => void
    flash: (id: CommandPaletteActionId) => void
    close: () => void
}

function triggerDownload(href: string, filename: string): void {
    const link = document.createElement("a")
    link.href = href
    link.download = filename
    link.click()
}

function copyEmail(actionDeps: CommandPaletteActionDependencies): void {
    writeClipboard(site.email)
        .then(() => {
            actionDeps.flash("copy-email")
            announce("Email copied to clipboard")
        })
        .catch(() => {
            window.location.assign(`mailto:${site.email}`)
        })
}

const actionHandlers: Record<CommandPaletteActionId, (actionDeps: CommandPaletteActionDependencies) => void> = {
    "toggle-theme": (actionDeps) => {
        const next = actionDeps.scheme === "dark" ? "light" : "dark"
        actionDeps.setScheme(next)
        actionDeps.close()
        announce(`Switched to ${next} theme`)
    },
    "use-system-theme": (actionDeps) => {
        actionDeps.setScheme("system")
        actionDeps.close()
        announce("Using system theme")
    },
    "download-cv": (actionDeps) => {
        triggerDownload(CV_PDF_PATH, "kevinkraemer-cv.pdf")
        actionDeps.close()
        announce("CV download started")
    },
    "copy-email": copyEmail,
}

export function runCommandPaletteAction(
    id: CommandPaletteActionId,
    actionDeps: CommandPaletteActionDependencies,
): void {
    actionHandlers[id](actionDeps)
}
