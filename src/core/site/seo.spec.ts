import { buildFullTitle } from "@core/site/seo"
import { site } from "@core/site/site-meta"
import { describe, expect, it } from "vite-plus/test"

describe("page titles", () => {
    it("appends site name when missing", () => {
        expect(buildFullTitle("About")).toBe(`About · ${site.name}`)
    })

    it("keeps title when it already contains site name", () => {
        expect(buildFullTitle(`About · ${site.name}`)).toBe(`About · ${site.name}`)
        expect(buildFullTitle(site.name)).toBe(site.name)
    })
})
