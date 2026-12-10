import type { NonEmpty } from "@core/non-empty"

export function isHomePath(pathname: string): boolean {
    return pathname === "/" || pathname === ""
}

function isSectionPath(pathname: string, section: string): boolean {
    return (
        pathname === section ||
        pathname === `${section}/` ||
        pathname.startsWith(`${section}/`) ||
        pathname.startsWith(`${section}#`) ||
        pathname.startsWith(`${section}?`)
    )
}

export function isCareerPath(pathname: string): boolean {
    return isSectionPath(pathname, "/career")
}

export function isLogsPath(pathname: string): boolean {
    return isSectionPath(pathname, "/logs")
}

function isUsesPath(pathname: string): boolean {
    return isSectionPath(pathname, "/uses")
}

type NavEntry = {
    label: string
    href: string
    keywords: string[]
    topNav?: boolean
    document?: boolean
    active?: "home" | "career" | "logs" | "uses" | "exact"
}

export const NAV_ENTRIES: NavEntry[] = [
    { label: "~/portfolio", href: "/", keywords: ["home", "start"], topNav: true, active: "home" },
    {
        label: "~/projects",
        href: "/projects",
        keywords: ["projects", "work", "case", "cases", "portfolio"],
        active: "exact",
    },
    {
        label: "~/career",
        href: "/career",
        keywords: ["cv", "resume", "experience", "career"],
        topNav: true,
        active: "career",
    },
    { label: "~/logs", href: "/logs", keywords: ["logs", "entries", "writing"], topNav: true, active: "logs" },
    { label: "~/about", href: "/about", keywords: ["bio", "story", "who"], active: "exact" },
    { label: "~/ama", href: "/ama", keywords: ["ama", "ask", "questions", "answers"], active: "exact" },
    { label: "~/contact", href: "/contact", keywords: ["email", "reach", "touch"], active: "exact" },
    { label: "~/search", href: "/search", keywords: ["search", "find", "grep"], active: "exact" },
    { label: "~/uses", href: "/uses", keywords: ["uses", "stack", "tools", "setup", "gear"], active: "uses" },
    { label: "~/privacy", href: "/privacy", keywords: ["privacy", "data", "tracking", "cookies"], active: "exact" },
    {
        label: "~/developers",
        href: "/developers",
        keywords: ["api", "docs", "agents", "openapi", "machine", "llm"],
        active: "exact",
    },
    {
        label: "~/labs",
        href: "/labs",
        keywords: ["labs", "experiments", "bias", "prospect", "framing", "decision", "prices", "paths"],
        active: "exact",
    },
    { label: "~/credits", href: "/credits", keywords: ["credits", "colophon", "stack", "built"], active: "exact" },
    {
        label: "~/ds",
        href: "/ds",
        keywords: ["ds", "design", "system", "atoms", "tokens", "components"],
        active: "exact",
    },
    {
        label: "~/scalar",
        href: "/scalar",
        keywords: ["scalar", "api", "reference", "docs"],
        document: true,
        active: "exact",
    },
]

export const TOP_NAV: NavEntry[] = NAV_ENTRIES.filter((entry) => entry.topNav)

type ActiveKind = "home" | "career" | "logs" | "uses"

const ACTIVE_MATCH: Record<ActiveKind, (pathname: string) => boolean> = {
    home: isHomePath,
    career: isCareerPath,
    logs: isLogsPath,
    uses: isUsesPath,
}

const ACTIVE_LABEL_FALLBACK = { home: "~/portfolio", career: "~/career" } as const

type LabelKind = keyof typeof ACTIVE_LABEL_FALLBACK

const LABEL_KINDS = ["home", "career"] as const satisfies readonly LabelKind[]

function labelFor(labelKind: LabelKind): string {
    return NAV_ENTRIES.find((entry) => entry.active === labelKind)?.label ?? ACTIVE_LABEL_FALLBACK[labelKind]
}

export function getCurrentPageLabel(pathname: string): string {
    const match = LABEL_KINDS.find((kind) => ACTIVE_MATCH[kind](pathname))
    if (match === undefined) {
        return "~/"
    }

    return labelFor(match)
}

export function isActiveFor(entry: NavEntry, pathname: string): boolean {
    const normalizedPathname = pathname.split(/[?#]/)[0]?.replace(/\/+$/, "") || "/"
    const target = entry.href.replace(/\/+$/, "") || "/"
    switch (entry.active) {
        case "home":
        case "career":
        case "logs":
        case "uses": {
            return ACTIVE_MATCH[entry.active](pathname)
        }
        case "exact":
        case undefined: {
            return normalizedPathname === target
        }
        default: {
            const exhaustive: never = entry.active
            return exhaustive
        }
    }
}

type SectionLink = {
    label: string
    href: string
}

declare module "@solidjs/router" {
    // oxlint-disable-next-line typescript/consistent-type-definitions -- declaration merging with RouteInfo from @solidjs/router needs an interface
    interface RouteInfo {
        sections?: NonEmpty<SectionLink>
    }
}
