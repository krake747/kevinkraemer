import { LabList } from "@features/lab/list"
import { LABS } from "@features/lab/registry"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the lab list", () => {
    it("links the prospect theory entry", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/prospect-theory"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Prospect Theory")
    })

    it("links the narrow framing entry", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/narrow-framing"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Narrow Framing")
    })

    it("links the price paths entry", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/price-paths"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Price Paths")
    })
})
