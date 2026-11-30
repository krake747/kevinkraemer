#!/usr/bin/env node

import { readFileSync, readdirSync, statSync, globSync } from "node:fs"

import { patterns, collectMatches } from "./cliche-patterns.mjs"

const DEFAULT_GLOB = "content/logs/**/*.md"
const FLAG_DISABLE = "--disable"
const FLAG_ENABLE = "--enable"
const FLAG_JSON = "--json"
const FLAG_HELP = "--help"

function help() {
    console.log(`cliche-lint — highlight LLM clichés in Logs

Usage:
  node scripts/prose/cliche-lint.mjs [files...] [flags]
  node scripts/prose/cliche-lint.mjs --disable colon-triple content/logs/**/*.md

Flags:
  --disable <id>   disable pattern (repeatable) e.g. --disable colon-triple
  --enable <id>    enable only this pattern (repeatable, inverts default)
  --json           JSON output { files: [{ file, matches: [{patternId,name,start,end,snippet}] }] }
  --help           this

Patterns (${patterns.length}):
  ${patterns.map((pattern) => pattern.id).join(", ")}

Examples:
  pnpm check:prose
  node scripts/prose/cliche-lint.mjs --disable colon-triple
  node scripts/prose/cliche-lint.mjs --json content/logs/2026-08-23-something-visible.md
`)
}

function parseArgs(argv) {
    const files = []
    const disables = new Set()
    const enables = new Set()
    let json = false
    for (let i = 2; i < argv.length; i++) {
        const arg = argv[i]
        if (arg === FLAG_HELP || arg === "-h") {
            help()
            process.exit(0)
        } else if (arg === FLAG_JSON) {
            json = true
        } else if (arg === FLAG_DISABLE) {
            const patternId = argv[++i]
            if (!patternId) {
                console.error("missing id after --disable")
                process.exit(2)
            }
            disables.add(patternId)
        } else if (arg === FLAG_ENABLE) {
            const patternId = argv[++i]
            if (!patternId) {
                console.error("missing id after --enable")
                process.exit(2)
            }
            enables.add(patternId)
        } else if (arg.startsWith("-")) {
            console.error(`unknown flag ${arg}`)
            process.exit(2)
        } else {
            files.push(arg)
        }
    }
    return { files, disables, enables, json }
}

function expandGlobs(globPatterns) {
    const matchedFiles = []
    for (const pattern of globPatterns) {
        try {
            // @ts-ignore - globSync may not exist on older Node but we check
            if (typeof globSync === "function") {
                // eslint-disable-next-line no-undef
                const hits = globSync(pattern)
                if (hits.length) {
                    matchedFiles.push(...hits)
                    continue
                }
            }
        } catch {}

        try {
            const st = statSync(pattern)
            if (st.isFile()) matchedFiles.push(pattern)
            else if (st.isDirectory()) matchedFiles.push(pattern)
        } catch {
            if (pattern.includes("**")) {
                walk("content/logs", matchedFiles)
            } else {
                matchedFiles.push(pattern)
            }
        }
    }
    return matchedFiles
}

function walk(directory, outputFiles) {
    let entries
    try {
        entries = readdirSync(directory, { withFileTypes: true })
    } catch {
        return
    }
    for (const entry of entries) {
        const childPath = `${directory}/${entry.name}`
        if (entry.isDirectory()) walk(childPath, outputFiles)
        else if (entry.isFile() && childPath.endsWith(".md")) outputFiles.push(childPath)
    }
}

function snippet(text, start, end) {
    const excerpt = text.slice(start, end).replace(/\s+/g, " ").trim()
    return excerpt.length > 120 ? excerpt.slice(0, 117) + "…" : excerpt
}

function main() {
    const { files, disables, enables, json } = parseArgs(process.argv)
    const inputFiles = files.length ? expandGlobs(files) : expandGlobs([DEFAULT_GLOB])

    const uniq = [...new Set(inputFiles)].sort((fileA, fileB) => fileA.localeCompare(fileB))

    let enabled = new Set(patterns.map((pattern) => pattern.id))
    if (enables.size) {
        enabled = new Set([...enables].filter((patternId) => patterns.some((pattern) => pattern.id === patternId)))
        for (const patternId of enables) {
            if (!patterns.some((pattern) => pattern.id === patternId)) {
                console.error(`unknown pattern id: ${patternId}`)
                process.exit(2)
            }
        }
    }
    for (const patternId of disables) {
        if (!patterns.some((pattern) => pattern.id === patternId)) {
            console.error(
                `unknown pattern id: ${patternId} (available: ${patterns.map((pattern) => pattern.id).join(", ")})`,
            )
            process.exit(2)
        }
        enabled.delete(patternId)
    }

    if (!uniq.length) {
        if (json) console.log(JSON.stringify({ files: [] }, null, 2))
        else console.log("No files matched. Checked 0 files.")
        process.exit(0)
    }

    const results = []
    let totalMatches = 0
    for (const file of uniq) {
        let raw
        try {
            raw = readFileSync(file, "utf8")
        } catch (error) {
            console.error(`skip ${file}: ${error.message}`)
            continue
        }
        let text = raw

        if (text.startsWith("---")) {
            const end = text.indexOf("\n---", 3)
            if (end !== -1) text = text.slice(end + 4)
        }

        text = text.replace(/```[\s\S]*?```/g, (match) => " ".repeat(match.length))
        text = text.replace(/~~~[\s\S]*?~~~/g, (match) => " ".repeat(match.length))

        text = text.replace(/`[^`]*`/g, (match) => " ".repeat(match.length))

        text = text.replace(/<!--[\s\S]*?-->/g, (match) => " ".repeat(match.length))

        text = text.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        const { matches } = collectMatches(text, enabled)
        totalMatches += matches.length
        const countsByPatternId = new Map()
        for (const match of matches)
            countsByPatternId.set(match.patternId, (countsByPatternId.get(match.patternId) || 0) + 1)

        results.push({
            file,
            matches: matches.map((match) => {
                const pattern = patterns.find((pattern) => pattern.id === match.patternId)
                return {
                    patternId: match.patternId,
                    name: pattern.name,
                    start: match.start,
                    end: match.end,
                    snippet: snippet(text, match.start, match.end),
                    badge: match.badge ?? null,
                    badgeTitle: match.badgeTitle ?? null,
                }
            }),
            counts: Object.fromEntries(countsByPatternId),
        })
    }

    if (json) {
        console.log(JSON.stringify({ files: results, totalMatches, enabled: [...enabled] }, null, 2))
    } else {
        for (const result of results) {
            if (!result.matches.length) continue
            console.log(`\n${result.file} — ${result.matches.length} match${result.matches.length === 1 ? "" : "es"}`)
            for (const match of result.matches) {
                const badge = match.badge ? ` [${match.badge}${match.badgeTitle ? ` ${match.badgeTitle}` : ""}]` : ""
                console.log(`  • ${match.patternId} — “${match.snippet}” — ${match.name}${badge}`)
            }
        }
        if (totalMatches === 0) {
            console.log(
                `✓ 0 clichés in ${uniq.length} file${uniq.length === 1 ? "" : "s"} (patterns: ${enabled.size}/${patterns.length})`,
            )
        } else {
            console.log(
                `\n${totalMatches} total match${totalMatches === 1 ? "" : "es"} in ${uniq.length} file${uniq.length === 1 ? "" : "s"} (patterns: ${enabled.size}/${patterns.length})`,
            )
            console.log(`Disable noisy patterns: node scripts/prose/cliche-lint.mjs --disable colon-triple`)
        }
    }
    process.exit(totalMatches ? 1 : 0)
}

main()
