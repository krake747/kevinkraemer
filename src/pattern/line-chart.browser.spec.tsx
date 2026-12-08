import { LineChart } from "@pattern/line-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the line chart", () => {
    it("draws one polyline per series and names the axes", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "textbook",
                        points: [
                            { x: -100, y: -50 },
                            { x: 100, y: 40 },
                        ],
                        dash: "5 4",
                    },
                    {
                        id: "yours",
                        points: [
                            { x: -100, y: -60 },
                            { x: 100, y: 50 },
                        ],
                    },
                ]}
                xDomain={[-100, 100]}
                yDomain={[-60, 50]}
                xName="outcome"
                yName="value"
            />
        ))
        expect(view.querySelectorAll("polyline")).toHaveLength(2)
        expect(view.textContent).toContain("outcome")
        expect(view.textContent).toContain("value")
    })
})
