import {
    LabValueChartCanvas,
    LabValueChartControls,
    LabValueChartParam,
    LabValueChartReadout,
    LabValueChartRoot,
} from "@features/lab/value-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

const formatYen = (amount: number) => `¥${Math.round(amount).toString()}`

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
            <LabValueChartCanvas xName="outcome in yen" yName="value" />
            <LabValueChartReadout format={formatYen} />
        </LabValueChartRoot>
    )
}

describe("the lab value chart", () => {
    it("draws the textbook and personal curves with a readout", () => {
        const view = renderToContainer(() => <TestChart />)
        expect(view.querySelectorAll("polyline")).toHaveLength(2)
        expect(view.textContent).toContain("Gains alpha")
        expect(view.textContent).toContain("Losing")
    })

    it("hides the textbook curve on request", () => {
        const view = renderToContainer(() => (
            <LabValueChartRoot>
                <LabValueChartCanvas showTextbook={false} xName="outcome in yen" yName="value" />
            </LabValueChartRoot>
        ))
        expect(view.querySelectorAll("polyline")).toHaveLength(1)
    })
})
