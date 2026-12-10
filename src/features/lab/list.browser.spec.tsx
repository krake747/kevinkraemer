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
        expect(view.textContent).toContain("Place the bets that taught me losses count double.")
    })

    it("links the narrow framing entry with its payoff line", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/narrow-framing"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Narrow Framing")
        expect(view.textContent).toContain("Answer twice, then watch bundle E lose to bundle F.")
    })

    it("links the price paths entry with its payoff line", () => {
        const view = renderToContainer(() => <LabList labs={LABS} />)
        const link = view.querySelector('a[href="/labs/price-paths"]')
        expect(link).not.toBeNull()
        expect(link?.textContent).toContain("Price Paths")
        expect(view.textContent).toContain("Judge two Innsbruck rides that scored 1.55 against 0.40 on the same close.")
    })
})
