import { LabRail } from "@features/lab/rail"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the lab rail", () => {
    it("indexes every section of the prospect theory file", () => {
        const view = renderToContainer(() => <LabRail />)
        for (const href of [
            "#lab-what-heading",
            "#lab-loss-heading",
            "#lab-curve-heading",
            "#lab-framing-heading",
            "#lab-reference-heading",
            "#lab-practice-heading",
            "#lab-leadership-heading",
            "#lab-sources-heading",
        ]) {
            expect(view.querySelector(`a[href="${href}"]`)).not.toBeNull()
        }
        expect(view.textContent).toContain("Kahneman and Tversky 1979")
    })
})
