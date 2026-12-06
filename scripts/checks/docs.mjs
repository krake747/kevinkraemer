import { execSync } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const root = new URL("../..", import.meta.url).pathname

const IGNORED_PREFIXES = [".agents/", ".opencode/"]
const IGNORED_PATHS = ["src/generated"]
const PATH_PATTERN = /`((?:src|docs|scripts|netlify|e2e)\/[A-Za-z0-9_./-]+?)`/g
const LINK_PATTERN = /\]\(([^)\s]+)\)/g
const LINE_POINTER_PATTERN =
    /[A-Za-z0-9_./[\]-]+\.(?:tsx?|mts|mjs|cjs|js|css|md|json|toml|ya?ml):(\d+)(?:-\d+)?(?![\w:])/g

const failures = []

function trackedFiles(pattern) {
    return execSync(`git ls-files '${pattern}'`, { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean)
}

export function readFileText(file) {
    return readFileSync(join(root, file), "utf8")
}

function blankFences(text) {
    return text
        .replace(/```[\s\S]*?```/g, (block) => block.replace(/[^\n]/g, ""))
        .replace(/~~~[\s\S]*?~~~/g, (block) => block.replace(/[^\n]/g, ""))
}

function markdownFiles() {
    return trackedFiles("*.md").filter((file) => !IGNORED_PREFIXES.some((prefix) => file.startsWith(prefix)))
}

function checkProjectPaths(file, text) {
    for (const match of text.matchAll(PATH_PATTERN)) {
        const candidate = match[1].replace(/\/$/, "")
        if (IGNORED_PATHS.some((prefix) => candidate === prefix || candidate.startsWith(`${prefix}/`))) {
            continue
        }
        if (!existsSync(join(root, candidate))) {
            failures.push(`dead path: ${candidate} (in ${file})`)
        }
    }
}

function checkRelativeLinks(file, text) {
    for (const match of text.matchAll(LINK_PATTERN)) {
        const linkTarget = match[1]
        if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(linkTarget)) {
            continue
        }
        const path = linkTarget.split(/[?#]/)[0]
        if (path === "" || !existsSync(resolve(root, dirname(file), path))) {
            failures.push(`broken link: ${linkTarget} (in ${file})`)
        }
    }
}

function checkCommands() {
    const scripts = new Set(Object.keys(JSON.parse(readFileText("package.json")).scripts))
    for (const line of readFileText("CONTRIBUTING.md").split("\n")) {
        if (!line.startsWith("|")) {
            continue
        }
        for (const match of line.matchAll(/`pnpm ([a-z][a-z0-9:-]*)`/g)) {
            if (!scripts.has(match[1])) {
                failures.push(`unknown script: pnpm ${match[1]} (in CONTRIBUTING.md)`)
            }
        }
    }
}

function checkAdrShape(file, text) {
    if (!/^docs\/adr\/[0-9]/.test(file)) {
        return
    }
    const lines = text.split("\n")
    if (lines.length > 40) {
        failures.push(`adr over 40 lines: ${lines.length} (in ${file})`)
    }
    if (!/^# .+/.test(lines[0] ?? "")) {
        failures.push(`adr missing title (in ${file})`)
    }
    if (/^Date: /m.test(text) || /^## Status/m.test(text)) {
        failures.push(`adr uses retired shape with Date/Status (in ${file})`)
    }
    const body = lines
        .slice(1)
        .join("\n")
        .split(/\n\s*\n/)[0]
        .replaceAll(/[`*_]/g, "")
        .trim()
    const sentences = body.split(/[.!?]+/).filter((part) => /[a-zA-Z0-9]/.test(part))
    if (sentences.length < 1 || sentences.length > 3) {
        failures.push(`adr needs 1 to 3 sentences, found ${sentences.length} (in ${file})`)
    }
    for (const match of text.matchAll(/^-\s+\*\*(.+?)\*\*/gm)) {
        if (match[1] !== "Considered Options" && match[1] !== "Consequences") {
            failures.push(`adr unexpected section "${match[1]}" (in ${file})`)
        }
    }
}

function checkSourceOfTruth(file, text) {
    if (!/^(docs\/(agents|design)\/.*\.md|docs\/(discovery|runtime)\.md)$/.test(file)) {
        return
    }
    if (!/source of truth/i.test(text)) {
        failures.push(`doc missing Source of truth: (in ${file})`)
    }
}

export function findEmDashes(text) {
    const hits = []
    const lines = text.split("\n")
    for (let i = 0; i < lines.length; i++) {
        let column = lines[i].indexOf("—")
        while (column !== -1) {
            hits.push({ line: i + 1, column: column + 1 })
            column = lines[i].indexOf("—", column + 1)
        }
    }
    return hits
}

export function findLinePointers(text) {
    const hits = []
    const lines = text.split("\n")
    for (let i = 0; i < lines.length; i++) {
        for (const match of lines[i].matchAll(LINE_POINTER_PATTERN)) {
            hits.push({ line: i + 1, pointer: match[0] })
        }
    }
    return hits
}

function checkLinePointers(file, text) {
    for (const hit of findLinePointers(text)) {
        failures.push(
            `line pointer rots on the next edit: ${hit.pointer} (in ${file}:${hit.line}); name the file or its exported symbol instead`,
        )
    }
}

function checkEmDashes(file, text) {
    for (const hit of findEmDashes(text)) {
        failures.push(`${file}:${hit.line}:${hit.column}`)
    }
}

const invokedDirectly = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]

if (invokedDirectly) {
    for (const file of markdownFiles()) {
        const raw = readFileText(file)
        const text = blankFences(raw)
        checkProjectPaths(file, text)
        checkRelativeLinks(file, text)
        checkLinePointers(file, text)
        checkAdrShape(file, text)
        checkSourceOfTruth(file, text)
        checkEmDashes(file, raw)
    }
    checkCommands()

    if (failures.length > 0) {
        for (const failure of failures) {
            console.error(failure)
        }
        console.error(`\n${failures.length} docs check failure(s): fix the docs or the code they describe.`)
        process.exit(1)
    }

    console.log("docs check passed")
}
