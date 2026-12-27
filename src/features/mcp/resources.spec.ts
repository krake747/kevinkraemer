import type { TapePrint } from "@core/ask/tape"
import { canonicalUrlFor } from "@core/site/urls"
import { listResources, readResource } from "@features/mcp/resources"
import { describe, expect, it } from "vite-plus/test"

const tapePrints: TapePrint[] = [
    {
        kind: "page",
        path: "/career",
        title: "Career",
        description: "Career facts",
        content: "Built a risk engine at Dennemeyer.",
    },
]

describe("the resource list", () => {
    it("publishes every tape page at its canonical URL", () => {
        const resources = listResources(tapePrints)
        expect(resources.length).toBeGreaterThan(0)
        expect(resources.map((resource) => resource.uri)).toContain(canonicalUrlFor("/career"))
        expect(resources[0]).toMatchObject({ mimeType: "text/markdown" })
    })
})

describe("reading a resource", () => {
    it("returns the page as markdown with its canonical URL", () => {
        const uri = canonicalUrlFor("/career")
        const contents = readResource(tapePrints, uri)
        expect(contents?.mimeType).toBe("text/markdown")
        expect(contents?.text).toMatch(/^# .+\n\n/)
        expect(contents?.text).toContain(`Canonical: ${uri}`)
    })

    it("returns nothing for a page that is not published", () => {
        expect(readResource(tapePrints, canonicalUrlFor("/not-a-page"))).toBeUndefined()
    })
})
