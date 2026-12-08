import { LineChart } from "@pattern/line-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

describe("the line chart", () => {
    it("draws one smooth path per series with tick labels on both axes", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "textbook",
                        tone: "ghost",
                        points: [
                            { x: -100, y: -50 },
                            { x: 100, y: 40 },
                        ],
                        dash: "5 4",
                    },
                    {
                        id: "yours",
                        tone: "signal",
                        points: [
                            { x: -100, y: -60 },
                            { x: 100, y: 50 },
                        ],
                        area: true,
                    },
                ]}
                xDomain={[-100, 100]}
                yDomain={[-60, 50]}
                xName="outcome"
                yName="value"
            />
        ))
        const curves = [...view.querySelectorAll("path")].filter((path) => path.getAttribute("d")?.startsWith("M"))
        expect(curves).toHaveLength(3)
        expect(view.textContent).toContain("outcome")
        expect(view.textContent).toContain("value")
        expect(view.textContent).toContain("-100")
    })

    it("marks the reference point when zero sits inside both domains", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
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
        expect(view.querySelectorAll("circle").length).toBeGreaterThan(0)
    })

    it("draws loss aversion guides with labels below the hover probe", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "yours",
                        points: [
                            { x: -400, y: -130 },
                            { x: 251, y: 129.5 },
                        ],
                    },
                ]}
                xDomain={[-400, 400]}
                yDomain={[-160, 220]}
                xName="outcome"
                yName="value"
                guides={{
                    lossX: -100,
                    gainX: 251,
                    level: 129.5,
                    lossLabel: "−€100",
                    gainLabel: "+€251",
                }}
            />
        ))
        expect(view.textContent).toContain("−€100")
        expect(view.textContent).toContain("+€251")
        expect(view.querySelectorAll("circle").length).toBeGreaterThanOrEqual(3)
    })

    it("anchors the edge x tick labels inward so the last label stays inside the frame", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "yours",
                        points: [
                            { x: -400, y: 0 },
                            { x: 400, y: 10 },
                        ],
                    },
                ]}
                xDomain={[-400, 400]}
                yDomain={[-60, 50]}
                xName="outcome"
                yName="value"
            />
        ))
        const labels = [...view.querySelectorAll("text")]
        const first = labels.find((label) => label.textContent === "-400")
        const last = labels.find((label) => label.textContent === "400")

        expect(first?.getAttribute("class")).toContain("[text-anchor:start]")
        expect(last?.getAttribute("class")).toContain("[text-anchor:end]")
    })

    it("hides the lowest y tick label when it sits at the bottom of the plot area", () => {
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "yours",
                        points: [
                            { x: -400, y: -100 },
                            { x: 400, y: 100 },
                        ],
                    },
                ]}
                xDomain={[-400, 400]}
                yDomain={[-100, 100]}
                xName="outcome"
                yName="value"
            />
        ))
        const labels = [...view.querySelectorAll("text")].map((label) => label.textContent)

        expect(labels).not.toContain("-100")
        expect(labels).toContain("0")
        expect(view.querySelectorAll("line").length).toBeGreaterThan(0)
    })
})
