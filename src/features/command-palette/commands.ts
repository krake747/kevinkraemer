import { NAV_ENTRIES } from "@core/site/navigation"
import { site } from "@core/site/site-meta"
import { RSS_PATH } from "@core/site/urls"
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
    | (CommandPaletteCommandBase & { kind: "external"; href: string })
    | (CommandPaletteCommandBase & { kind: "action"; id: CommandPaletteActionId; flashLabel?: string })

const PAGE_COMMANDS: CommandPaletteCommand[] = NAV_ENTRIES.map((navEntry) => {
    return {
        kind: "route",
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

type MatchScore = 0 | 1

function scoreCommand(command: CommandPaletteCommand, query: string): MatchScore | null {
    const haystack = [command.label, ...(command.keywords ?? [])].join(" ").toLowerCase()
    if (!haystack.includes(query)) {
        return null
    }
    return command.label.toLowerCase().startsWith(query) ? 0 : 1
}

export function matchCommandPaletteCommands(query: string, commands: CommandPaletteCommand[]): CommandPaletteCommand[] {
    const trimmed = query.trim().toLowerCase()
    if (trimmed === "") {
        return commands
    }
    return commands
        .map((command) => ({ command, score: scoreCommand(command, trimmed) }))
        .filter((scored) => scored.score !== null)
        .toSorted((scoreA, scoreB) => (scoreA.score ?? 1) - (scoreB.score ?? 1))
        .map((scored) => scored.command)
}
