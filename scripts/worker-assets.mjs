import { cpSync, existsSync, globSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const matches = globSync(join(".cloudflare", "output", "*", "workers", "*", "assets"))
const assetsDir = matches[0]
if (assetsDir === undefined) {
    throw new Error("worker-assets: no Cloudflare assets directory found under .cloudflare/output")
}

const clientDir = join("dist", "client")
if (!existsSync(clientDir)) {
    throw new Error("worker-assets: dist/client is missing, run pnpm build first")
}

cpSync(clientDir, assetsDir, { recursive: true })

const headersPath = join(assetsDir, "_headers")
const headers = readFileSync(headersPath, "utf8")
const kept = []
let policy = null
for (const line of headers.split("\n")) {
    if (/^\s*Content-Security-Policy:/.test(line)) {
        policy = line.replace(/^\s*Content-Security-Policy:\s*/, "")
        continue
    }
    kept.push(line)
}
if (policy === null) {
    throw new Error("worker-assets: no Content-Security-Policy line found in _headers")
}
writeFileSync(headersPath, kept.join("\n"))
writeFileSync(join(assetsDir, "csp.txt"), policy)
console.log(`worker-assets: merged ${clientDir} into ${assetsDir}, extracted ${policy.length}-char CSP`)
