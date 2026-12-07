import { readdirSync, statSync } from "node:fs"
import { dirname, join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

import { prerenderPaths, sitemapPaths } from "@core/site/prerender-paths"
import { describe, expect, it } from "vite-plus/test"

const content = {
    logs: [{ id: "first" }, { id: "second" }],
    projects: [{ id: "site" }],
}

const ROUTES_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "routes")

function staticRoutePaths(): string[] {
    const paths: string[] = []
    const walk = (directory: string) => {
        for (const entry of readdirSync(directory)) {
            const absolute = join(directory, entry)
            if (statSync(absolute).isDirectory()) {
                walk(absolute)
                continue
            }
            if (!entry.endsWith(".tsx") || entry.includes(".spec.")) {
                continue
            }
            const segments = relative(ROUTES_DIR, absolute)
                .replace(/\.tsx$/, "")
                .split(sep)
            if (segments.some((segment) => segment.startsWith("["))) {
                continue
            }
            const withoutIndex = segments.filter((segment) => segment !== "index")
            paths.push(`/${withoutIndex.join("/")}`)
        }
    }
    walk(ROUTES_DIR)

    return paths
}

describe("the prerender path list", () => {
    it("adds log and project paths to the static routes", () => {
        const paths = prerenderPaths(content)
        expect(paths).toContain("/")
        expect(paths).toContain("/search")
        expect(paths).toContain("/logs/first")
        expect(paths).toContain("/logs/second")
        expect(paths).toContain("/projects/site")
    })
})

describe("the sitemap path list", () => {
    it("drops the search page and sorts", () => {
        const paths = sitemapPaths(content)
        expect(paths).not.toContain("/search")
        expect(paths).toContain("/logs/first")
        expect(paths).toEqual([...paths].toSorted())
    })
})

describe("the prerender route coverage", () => {
    it("renders every static file route", () => {
        const routes = staticRoutePaths()
        expect(routes.length).toBeGreaterThan(0)
        const paths = prerenderPaths({ logs: [], projects: [] })
        for (const route of routes) {
            expect(paths, `${route} has no prerender entry`).toContain(route)
        }
    })
})
