import { LineChart } from "@pattern/line-chart"
import { renderToContainer } from "@testing/render"
import { describe, expect, it, vi } from "vite-plus/test"

function dotCenter(dot: Element | undefined, axis: "x" | "y"): number {
    return Number(dot?.getAttribute(axis)) + Number(dot?.getAttribute("width")) / 2
}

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
        expect(view.querySelectorAll('rect[data-mark="point"]').length).toBeGreaterThan(0)
    })

    it("draws loss aversion guides with labels beside their dots", () => {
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
        const dots = [...view.querySelectorAll('rect[data-mark="point"]')]
        expect(dots.length).toBeGreaterThanOrEqual(3)
        const labels = [...view.querySelectorAll("text")]
        const lossLabel = labels.find((label) => label.textContent === "−€100")
        const gainLabel = labels.find((label) => label.textContent === "+€251")
        const lossDot = dots[1]
        const gainDot = dots[2]
        expect(Math.abs(Number(lossLabel?.getAttribute("x")) - dotCenter(lossDot, "x"))).toBeLessThanOrEqual(1)
        expect(Math.abs(Number(lossLabel?.getAttribute("y")) - (dotCenter(lossDot, "y") + 16))).toBeLessThanOrEqual(1)
        expect(Math.abs(Number(gainLabel?.getAttribute("x")) - dotCenter(gainDot, "x"))).toBeLessThanOrEqual(1)
        expect(Math.abs(Number(gainLabel?.getAttribute("y")) - (dotCenter(gainDot, "y") - 12))).toBeLessThanOrEqual(1)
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

    it("sets the value name rotated clear of the tick labels", () => {
        vi.stubGlobal("matchMedia", () => ({
            matches: true,
            media: "(min-width: 640px)",
            addEventListener: () => {},
            removeEventListener: () => {},
            addListener: () => {},
            removeListener: () => {},
            dispatchEvent: () => false,
            onchange: null,
        }))
        const view = renderToContainer(() => (
            <LineChart
                aria-label="Value against outcome"
                series={[
                    {
                        id: "yours",
                        points: [
                            { x: -400, y: -500 },
                            { x: 400, y: 300 },
                        ],
                    },
                ]}
                xDomain={[-400, 400]}
                yDomain={[-500, 300]}
                xName="outcome"
                yName="value"
            />
        ))
        const labels = [...view.querySelectorAll("text")]
        document.body.appendChild(view)
        const valueName = labels.find((label) => label.textContent === "value")
        const tickLeft = labels
            .filter((label) => label.getAttribute("text-anchor") === "end")
            .map((label) => label.getBBox())
            .reduce((left, box) => Math.min(left, box.x), Number.POSITIVE_INFINITY)
        view.remove()
        expect(valueName?.getAttribute("transform")).toContain("rotate(-90")
        const valueX = Number(valueName?.getAttribute("x"))
        expect(valueX - 8).toBeGreaterThanOrEqual(0)
        expect(valueX + 8).toBeLessThanOrEqual(tickLeft)
        vi.unstubAllGlobals()
    })
})
