import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const FUNCTIONS_DIR = fileURLToPath(new URL("../dist/functions/", import.meta.url))

const handlerSource = `import { handleRequest } from "../server/server.js"

export default async (request) => handleRequest(request)

export const config = { path: ["/ask", "/mcp"] }
`

await mkdir(FUNCTIONS_DIR, { recursive: true })
await writeFile(join(FUNCTIONS_DIR, "api.mjs"), handlerSource)
console.log("function: /ask, /mcp -> dist/functions/api.mjs")
