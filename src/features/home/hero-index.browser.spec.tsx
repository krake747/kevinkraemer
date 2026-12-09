import { HomeHeroIndex } from "@features/home/hero-index"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the home site index", () => {
    it("links to projects and labs without duplicating the logs destination", () => {
        const view = renderToContainer(() => <HomeHeroIndex />)
        const links = [...view.querySelectorAll("nav a")]

        expect(links.map((link) => link.getAttribute("href"))).toEqual(["/projects", "/labs", "/contact", "/ama"])
        expect(view.textContent).toContain("ls ~/labs")
        expect(view.textContent).not.toContain("tail -f ~/logs")
    })
})
