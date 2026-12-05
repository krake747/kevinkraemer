import type { CatalogEntry } from "@core/site/catalog"
import type { Endpoint } from "@core/site/endpoints"
import { CV_PDF_PATH } from "@core/site/urls"
import { userLocale } from "@ui-sdk/core"
import * as v from "valibot"
import { parse as parseYaml } from "yaml"

export type SkillFile = {
    name: string
    markdown: string
}

const skillNamePattern = /^(?!.*--)[a-z0-9][a-z0-9-]{0,63}$/
const skillFrontmatter = /^---\r?\n([\s\S]*?)\r?\n---/
const skillNameCollator = new Intl.Collator(userLocale() ?? "en")
const textEncoder = new TextEncoder()
const SKILL_DESCRIPTION_MAX_LENGTH = 1024

export async function buildSkillsIndex(skills: SkillFile[]) {
    const entries = await Promise.all(
        skills.map(async ({ name, markdown }) => {
            const attributes = skillAttributes(name, markdown)
            return {
                name,
                type: "skill-md" as const,
                description: attributes.description,
                url: `/.well-known/agent-skills/${name}/SKILL.md`,
                digest: `sha256:${await sha256HexDigest(markdown)}`,
            }
        }),
    )

    return {
        $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
        skills: entries.toSorted((skillA, skillB) => skillNameCollator.compare(skillA.name, skillB.name)),
    }
}

function skillAttributes(name: string, markdown: string): { name: string; description: string } {
    const attributes = skillFrontmatterAttributes(name, markdown)
    return {
        name: skillNameEntry({ directory: name, rawValue: attributes.name }),
        description: skillDescriptionEntry({ name, rawValue: attributes.description }),
    }
}

const SkillNameSchema = v.pipe(v.string(), v.regex(skillNamePattern))

const SkillDescriptionSchema = v.pipe(v.string(), v.trim(), v.minLength(1), v.maxLength(SKILL_DESCRIPTION_MAX_LENGTH))

const SkillFrontmatterSchema = v.object({ name: v.unknown(), description: v.unknown() })

type SkillFrontmatter = v.InferOutput<typeof SkillFrontmatterSchema>

function skillFrontmatterAttributes(name: string, markdown: string): SkillFrontmatter {
    const match = skillFrontmatter.exec(markdown)
    if (match === null) {
        throw new Error(`Skill ${name} needs front matter`)
    }
    const parsed = v.safeParse(SkillFrontmatterSchema, parseYaml(match[1] ?? ""))
    if (!parsed.success) {
        throw new Error(`Skill ${name} needs front matter`)
    }

    return parsed.output
}

function skillNameEntry(candidate: { directory: string; rawValue: unknown }): string {
    if (!v.is(SkillNameSchema, candidate.rawValue)) {
        throw new Error(`Skill ${candidate.directory} needs a lowercase, hyphenated name`)
    }
    if (candidate.rawValue !== candidate.directory) {
        throw new Error(`Skill ${candidate.directory} needs a name that matches its directory`)
    }

    return candidate.rawValue
}

function skillDescriptionEntry(candidate: { name: string; rawValue: unknown }): string {
    if (!v.is(SkillDescriptionSchema, candidate.rawValue)) {
        if (typeof candidate.rawValue !== "string" || candidate.rawValue.trim().length === 0) {
            throw new Error(`Skill ${candidate.name} needs a description`)
        }
        throw new Error(
            `Skill ${candidate.name} needs a description of at most ${SKILL_DESCRIPTION_MAX_LENGTH} characters`,
        )
    }

    return candidate.rawValue
}

async function sha256HexDigest(markdown: string): Promise<string> {
    const bytes = textEncoder.encode(markdown)
    const hash = await crypto.subtle.digest("SHA-256", bytes)
    return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

const discoveryLinks = [
    '</.well-known/ard.json>; rel="ard"',
    '</llms.txt>; rel="describedby"',
    '</openapi.json>; rel="service-desc"',
    '</logs>; rel="archives"',
    '</sitemap-index.xml>; rel="sitemap"',
]

const contentSecurityPolicyDirectives = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
    "script-src-elem 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data: https://fonts.scalar.com",
    "connect-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
]

// See ADR-0010.
const scriptHashDirectives = new Set(["script-src", "script-src-elem"])

// See ADR-0010.
const executableScriptTypes = new Set([
    "",
    "module",
    "application/ecmascript",
    "application/javascript",
    "application/x-ecmascript",
    "application/x-javascript",
    "text/ecmascript",
    "text/javascript",
    "text/javascript1.0",
    "text/javascript1.1",
    "text/javascript1.2",
    "text/javascript1.3",
    "text/javascript1.5",
    "text/jscript",
    "text/livescript",
    "text/x-ecmascript",
    "text/x-javascript",
])

const scriptTagPattern = /<script((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>/gi
const srcAttributePattern = /\bsrc\s*=/i
const typeAttributePattern = /\btype\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i

export function extractExecutableInlineScripts(html: string): string[] {
    const scripts: string[] = []
    for (const match of html.matchAll(scriptTagPattern)) {
        const attributes = match[1] ?? ""
        const body = match[2] ?? ""
        if (srcAttributePattern.test(attributes)) {
            continue
        }
        const typeMatch = typeAttributePattern.exec(attributes)
        if (typeMatch !== null) {
            const scriptType = (typeMatch[1] ?? "")
                .replace(/^['"]|['"]$/g, "")
                .trim()
                .toLowerCase()
            if (!executableScriptTypes.has(scriptType)) {
                continue
            }
        }
        scripts.push(body)
    }

    return scripts
}

const hashSourcePattern = /^'sha(256|384|512)[:-]/

export function withScriptHashes(cspHeaderValue: string, hashSources: string[]): string {
    const hashes = [...new Set(hashSources)].toSorted()
    return cspHeaderValue
        .split(";")
        .map((directive) => directive.trim())
        .filter((directive) => directive.length > 0)
        .map((directive) => {
            const name = directive.split(/\s+/, 1)[0] ?? ""
            if (!scriptHashDirectives.has(name)) {
                return directive
            }
            const sources = directive
                .split(/\s+/)
                .slice(1)
                .filter((source) => source !== "'unsafe-inline'" && !hashSourcePattern.test(source))

            return [name, ...sources, ...hashes].join(" ")
        })
        .join("; ")
}

const securityHeaders = [
    ["X-Content-Type-Options", "nosniff"],
    ["Referrer-Policy", "strict-origin-when-cross-origin"],
    ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
    ["Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload"],
    ["Content-Security-Policy", contentSecurityPolicyDirectives.join("; ")],
    ["Cross-Origin-Opener-Policy", "same-origin"],
    ["Cross-Origin-Resource-Policy", "same-origin"],
] as const

function headerBlock(endpoint: Endpoint, apiVersion: string): string {
    const lines = [endpoint.path]
    if (endpoint.headers?.contentType !== undefined) {
        lines.push(`  Content-Type: ${endpoint.headers.contentType}`)
    }
    lines.push(`  API-Version: ${apiVersion}`)
    if (endpoint.headers?.cacheControl !== undefined) {
        lines.push(`  Cache-Control: ${endpoint.headers.cacheControl}`)
    }

    return lines.join("\n")
}

const cacheBlocks = [
    ["/social-preview.png", "public, max-age=86400"],
    [CV_PDF_PATH, "public, max-age=86400"],
    ["/.well-known/*", "public, max-age=86400"],
    ["/fonts/*", "public, max-age=31536000, immutable"],
    ["/assets/*", "public, max-age=31536000, immutable"],
] as const

export function buildHeaders(endpoints: Endpoint[], apiVersion: string): string {
    const headerBlocks = endpoints
        .filter((endpoint) => endpoint.headers !== undefined)
        .map((endpoint) => headerBlock(endpoint, apiVersion))
    const globalHeaders = [
        "/*",
        ...discoveryLinks.map((link) => `  Link: ${link}`),
        ...securityHeaders.map(([headerName, headerValue]) => `  ${headerName}: ${headerValue}`),
    ].join("\n")
    const cacheHeaders = cacheBlocks.map(([path, cacheControl]) => `${path}\n  Cache-Control: ${cacheControl}`)
    return [globalHeaders, ...headerBlocks, ...cacheHeaders].join("\n\n")
}

export function buildLinkset(catalogEntries: CatalogEntry[], origin: string) {
    return {
        linkset: [
            {
                anchor: `${origin}/`,
                item: catalogEntries.map((catalogEntry) => ({
                    href: `${origin}${catalogEntry.path}`,
                    rel: catalogEntry.rel,
                    type: catalogEntry.type,
                    title: catalogEntry.title,
                })),
            },
        ],
    }
}
