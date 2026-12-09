import {
    LabValueChartCanvas,
    LabValueChartControls,
    LabValueChartFormula,
    LabValueChartParam,
    LabValueChartReadout,
    LabValueChartRoot,
} from "@features/lab/value-chart"
import type { JSX } from "@solidjs/web"
import { renderToContainer } from "@testing/render"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser/context"

const formatEuro = (amount: number) => `€${Math.round(amount).toString()}`

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

const settle = async () => {
    for (let round = 0; round < 5; round++) {
        await tick()
    }
}

const attached: Array<HTMLElement> = []

afterEach(() => {
    for (const node of attached.splice(0)) {
        node.remove()
    }
})

function renderAttached(renderView: () => JSX.Element): HTMLElement {
    const view = renderToContainer(renderView)
    document.body.appendChild(view)
    attached.push(view)

    return view
}

function sliderByLabel(view: HTMLElement, name: string): HTMLInputElement {
    const inputs = [...view.querySelectorAll('input[type="range"]')]
    for (const input of inputs) {
        if (!(input instanceof HTMLInputElement)) {
            continue
        }
        if (input.labels?.[0]?.textContent === name) {
            return input
        }
    }
    throw new Error(`the value chart has no slider named ${name}`)
}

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
            <LabValueChartFormula />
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

describe("the value function formula", () => {
    it("shows both branches at the 1992 medians", async () => {
        const view = renderAttached(() => <TestChart />)
        await settle()

        expect(view.querySelectorAll(".katex").length).toBe(2)
        const tex = [...view.querySelectorAll("annotation")].map((node) => node.textContent)
        expect(tex).toContain("v(x) = x^{0.88}")
        expect(tex).toContain("v(x) = -2.25(-x)^{0.88}")
    })

    it("follows the loss aversion slider", async () => {
        const view = renderAttached(() => <TestChart />)
        await settle()
        const tex = () => [...view.querySelectorAll("annotation")].map((node) => node.textContent)
        expect(tex()).toContain("v(x) = -2.25(-x)^{0.88}")

        sliderByLabel(view, "Loss aversion").focus()
        await userEvent.keyboard("{ArrowRight}")
        await settle()

        expect(tex()).toContain("v(x) = -2.30(-x)^{0.88}")
        expect(tex()).not.toContain("v(x) = -2.25(-x)^{0.88}")
    })
})

describe("the loss aversion guides", () => {
    it("labels the matching gain at the defaults and names it in the chart", async () => {
        const view = renderAttached(() => <TestChart />)
        await settle()

        expect(view.textContent).toContain("+€251")
        expect(view.querySelector("svg")?.getAttribute("aria-label")).toContain("€251")
    })

    it("moves the matching gain when the loss aversion slider moves", async () => {
        const view = renderAttached(() => <TestChart />)
        await settle()
        expect(view.textContent).toContain("+€251")

        sliderByLabel(view, "Loss aversion").focus()
        await userEvent.keyboard("{ArrowRight}")
        await settle()

        expect(view.textContent).toContain("+€258")
        expect(view.textContent).not.toContain("+€251")
    })

    it("clamps the gain guide with an arrow when the gain leaves the domain", async () => {
        const view = renderAttached(() => <TestChart />)
        await settle()

        sliderByLabel(view, "Gains alpha").focus()
        await userEvent.keyboard("{Home}")
        await settle()
        sliderByLabel(view, "Loss aversion").focus()
        await userEvent.keyboard("{End}")
        await settle()

        expect(view.textContent).toContain("→ +€")
        expect(view.querySelector("svg")?.getAttribute("aria-label")).toContain("matches a gain of €")
    })
})
