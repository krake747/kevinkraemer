import {
    LabValueChartCanvas,
    LabValueChartControls,
    LabValueChartParam,
    LabValueChartReadout,
    LabValueChartRoot,
} from "@features/lab/value-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

const formatEuro = (amount: number) => `€${Math.round(amount).toString()}`

function TestChart() {
    return (
        <LabValueChartRoot>
            <LabValueChartControls>
                <LabValueChartParam param="alpha" min={0.5} max={1.2} step={0.01}>
                    Gains alpha
                </LabValueChartParam>
                <LabValueChartParam param="beta" min={0.5} max={1.2} step={0.01}>
                    Losses beta
                </LabValueChartParam>
                <LabValueChartParam param="lambda" min={1} max={4} step={0.05}>
                    Loss aversion
                </LabValueChartParam>
            </LabValueChartControls>
            <LabValueChartCanvas xName="outcome in euros" yName="value" />
            <LabValueChartReadout format={formatEuro} />
        </LabValueChartRoot>
    )
}

describe("the lab value chart", () => {
    it("draws the textbook and personal curves with a legend and a readout", () => {
        const view = renderToContainer(() => <TestChart />)
        const curves = [...view.querySelectorAll("path")].filter((path) => path.getAttribute("d")?.startsWith("M"))
        expect(curves.length).toBeGreaterThanOrEqual(2)
        expect(view.textContent).toContain("Gains alpha")
        expect(view.textContent).toContain("your curve")
        expect(view.textContent).toContain("1992 estimate")
        expect(view.textContent).toContain("Losing")
    })

    it("hides the textbook curve and its legend entry on request", () => {
        const view = renderToContainer(() => (
            <LabValueChartRoot>
                <LabValueChartCanvas showTextbook={false} xName="outcome in euros" yName="value" />
            </LabValueChartRoot>
        ))
        expect(view.textContent).not.toContain("1992 estimate")
    })
})
