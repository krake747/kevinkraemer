import { LabList } from "@features/lab/list"
import { LABS } from "@features/lab/registry"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the lab list", () => {
    it("links the prospect theory entry with its payoff line", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/prospect-theory"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Prospect Theory")
        expect(view.textContent).toContain("Place the bets: losses loom 2.25×.")
    })

    it("links the narrow framing entry with its payoff line", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/narrow-framing"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Narrow Framing")
        expect(view.textContent).toContain("Split the bundle: F pays €100 more in both states.")
    })

    it("links the price paths entry with its payoff line", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/price-paths"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Price Paths")
        expect(view.textContent).toContain("Drag the path: same +10% close, different ride.")
    })
})
