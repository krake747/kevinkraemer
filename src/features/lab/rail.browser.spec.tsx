import { LabRail } from "@features/lab/rail"
import { LabValueChartRoot } from "@features/lab/value-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the lab rail", () => {
    it("indexes every section and tracks the live figure", () => {
        const view = renderToContainer(() => (
            <LabValueChartRoot>
                <LabRail />
            </LabValueChartRoot>
        ))
        for (const href of [
            "#lab-what-heading",
            "#lab-loss-heading",
            "#lab-bet-heading",
            "#lab-curve-heading",
            "#lab-framing-heading",
            "#lab-flip-heading",
            "#lab-reference-heading",
            "#lab-zero-heading",
            "#lab-practice-heading",
            "#lab-leadership-heading",
            "#lab-sources-heading",
        ]) {
            expect(view.querySelector(`a[href="${href}"]`)).not.toBeNull()
        }
        expect(view.textContent).toContain("loss translated")
    })
})
