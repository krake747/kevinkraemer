import { NAV_ENTRIES } from "@core/site/navigation"
import { site } from "@core/site/site-meta"
import { RSS_PATH } from "@core/site/urls"
import { fuzzyScore } from "@ui-sdk/core/text-match"
import { BriefcaseBusinessIcon, CodeXmlIcon, DownloadIcon, MailIcon, RssIcon, SunMoonIcon } from "@ui/icon"
import type { Component } from "solid-js"

export type CommandPaletteActionId = "toggle-theme" | "use-system-theme" | "copy-email" | "download-cv"

type CommandPaletteIcon = Component<{ class?: string }>

type CommandPaletteCommandBase = {
    label: string
    group: "pages" | "actions"
    keywords?: string[]
    icon: CommandPaletteIcon | null
}

export type CommandPaletteCommand =
    | (CommandPaletteCommandBase & { kind: "route"; href: string })
    | (CommandPaletteCommandBase & { kind: "document"; href: string })
    | (CommandPaletteCommandBase & { kind: "external"; href: string })
    | (CommandPaletteCommandBase & { kind: "action"; id: CommandPaletteActionId; flashLabel?: string })

const PAGE_COMMANDS: CommandPaletteCommand[] = NAV_ENTRIES.map((navEntry) => {
    return {
        kind: navEntry.document === true ? "document" : "route",
        group: "pages",
        label: navEntry.label,
        href: navEntry.href,
        keywords: navEntry.keywords,
        icon: null,
    }
})

const ACTION_COMMANDS = [
    {
        kind: "action",
        group: "actions",
        id: "toggle-theme",
        label: "toggle theme",
        keywords: ["theme", "dark", "light", "mode"],
        icon: SunMoonIcon,
    },
    {
        kind: "action",
        group: "actions",
        id: "use-system-theme",
        label: "use system theme",
        keywords: ["theme", "system", "auto", "mode"],
        icon: SunMoonIcon,
    },
    {
        kind: "action",
        group: "actions",
        id: "copy-email",
        label: "copy email",
        keywords: ["copy", "email", "mail", site.email],
        icon: MailIcon,
        flashLabel: "email copied",
    },
    {
        kind: "action",
        group: "actions",
        id: "download-cv",
        label: "download cv",
        keywords: ["download", "pdf"],
        icon: DownloadIcon,
    },
] satisfies CommandPaletteCommand[]

const EXTERNAL_COMMANDS = [
    {
        kind: "external",
        group: "actions",
        label: "rss feed",
        href: RSS_PATH,
        keywords: ["rss", "feed", "subscribe", "logs", "blog", "xml"],
        icon: RssIcon,
    },
    {
        kind: "external",
        group: "actions",
        label: "github",
        href: site.socials.github,
        keywords: ["github", "code", "repo", "open source"],
        icon: CodeXmlIcon,
    },
    {
        kind: "external",
        group: "actions",
        label: "linkedin",
        href: site.socials.linkedin,
        keywords: ["linkedin", "career", "profile", "network", "work"],
        icon: BriefcaseBusinessIcon,
    },
] satisfies CommandPaletteCommand[]

export function getCommandPaletteCommands(): CommandPaletteCommand[] {
    return [...PAGE_COMMANDS, ...ACTION_COMMANDS, ...EXTERNAL_COMMANDS]
}

type ScoredCommand = { command: CommandPaletteCommand; labelMatch: boolean; score: number }

function scoreCommand(command: CommandPaletteCommand, query: string): ScoredCommand | null {
    const labelScore = fuzzyScore(command.label, query)
    let bestKeyword = 0
    for (const keyword of command.keywords ?? []) {
        const keywordScore = fuzzyScore(keyword, query) * 0.95
        if (keywordScore > bestKeyword) {
            bestKeyword = keywordScore
        }
    }
    const combined = [command.label, ...(command.keywords ?? [])].join(" ")
    const combinedScore = fuzzyScore(combined, query) * 0.99
    const best = Math.max(labelScore, bestKeyword, combinedScore)
    if (best <= 0) {
        return null
    }

    return { command, labelMatch: labelScore > 0, score: best }
}

export function matchCommandPaletteCommands(query: string, commands: CommandPaletteCommand[]): CommandPaletteCommand[] {
    const trimmed = query.trim()
    if (trimmed === "") {
        return commands
    }

    return commands
        .map((command) => scoreCommand(command, trimmed))
        .filter((scored): scored is ScoredCommand => scored !== null)
        .toSorted(
            (scoreA, scoreB) => Number(scoreB.labelMatch) - Number(scoreA.labelMatch) || scoreB.score - scoreA.score,
        )
        .map((scored) => scored.command)
}
