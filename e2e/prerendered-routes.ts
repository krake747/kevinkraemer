import { readdirSync } from "node:fs"
import { join } from "node:path"

export function prerenderedRoutes(directory = "dist/client", prefix = ""): string[] {
    const routes: string[] = []
    for (const dirent of readdirSync(directory, { withFileTypes: true })) {
        if (dirent.isDirectory()) {
            routes.push(...prerenderedRoutes(join(directory, dirent.name), `${prefix}/${dirent.name}`))
        } else if (dirent.name.endsWith(".html")) {
            const name = dirent.name.slice(0, -".html".length)
            routes.push(name === "index" ? prefix || "/" : `${prefix}/${name}`)
        }
    }
    return routes.toSorted()
}
