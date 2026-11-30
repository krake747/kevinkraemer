import { createHash } from "node:crypto"
import { readFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { extractExecutableInlineScripts, withScriptHashes } from "@core/site/site-files"

const clientDir = fileURLToPath(new URL("../dist/client/", import.meta.url))
const headersPath = join(clientDir, "_headers")

async function htmlFiles(dir: string, base = ""): Promise<string[]> {
    const entries = await readdir(join(dir, base), { withFileTypes: true })
    const files: string[] = []
    for (const entry of entries) {
        const relative = join(base, entry.name)
        if (entry.isDirectory()) {
            files.push(...(await htmlFiles(dir, relative)))
        } else if (entry.isFile() && entry.name.endsWith(".html")) {
            files.push(relative)
        }
    }
    return files.toSorted()
}

function hashSource(scriptBody: string): string {
    return `'sha256-${createHash("sha256").update(scriptBody, "utf8").digest("base64")}'`
}

const pages = await htmlFiles(clientDir)
const scriptBodies = new Map<string, string>()
for (const page of pages) {
    const html = await readFile(join(clientDir, page), "utf8")
    for (const body of extractExecutableInlineScripts(html)) {
        if (!scriptBodies.has(body)) {
            scriptBodies.set(body, page)
        }
    }
}
if (scriptBodies.size === 0) {
    throw new Error("csp-hashes: no executable inline scripts found; refusing to tighten the policy")
}
const hashSources = [...scriptBodies.keys()].map(hashSource)

const headers = await readFile(headersPath, "utf8")
const lines = headers.split("\n")
let patched = false
const updated = lines.map((line) => {
    const match = /^(\s*Content-Security-Policy:\s*)(.*)$/.exec(line)
    if (match === null) {
        return line
    }
    patched = true
    return `${match[1]}${withScriptHashes(match[2] ?? "", hashSources)}`
})
if (!patched) {
    throw new Error("csp-hashes: no Content-Security-Policy line in dist/client/_headers")
}
await writeFile(headersPath, updated.join("\n"))
console.log(`csp-hashes: ${hashSources.length} script hashes from ${pages.length} pages`)
