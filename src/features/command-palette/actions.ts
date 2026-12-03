import { site } from "@core/site/site-meta"
import { CV_PDF_PATH } from "@core/site/urls"
import type { CommandPaletteActionId } from "@features/command-palette/commands"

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
    navigator.clipboard
        .writeText(site.email)
        .then(() => {
            actionDeps.flash("copy-email")
        })
        .catch(() => {
            window.location.assign(`mailto:${site.email}`)
        })
}

const actionHandlers: Record<CommandPaletteActionId, (actionDeps: CommandPaletteActionDependencies) => void> = {
    "toggle-theme": (actionDeps) => {
        actionDeps.setScheme(actionDeps.scheme === "dark" ? "light" : "dark")
        actionDeps.close()
    },
    "use-system-theme": (actionDeps) => {
        actionDeps.setScheme("system")
        actionDeps.close()
    },
    "download-cv": (actionDeps) => {
        triggerDownload(CV_PDF_PATH, "kevinkraemer-cv.pdf")
        actionDeps.close()
    },
    "copy-email": copyEmail,
}

export function runCommandPaletteAction(
    id: CommandPaletteActionId,
    actionDeps: CommandPaletteActionDependencies,
): void {
    actionHandlers[id](actionDeps)
}
