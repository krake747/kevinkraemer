import { LabPricePathsDemo } from "@features/lab/price-paths"
import { renderToContainer } from "@testing/render"
import { afterEach, describe, expect, it } from "vite-plus/test"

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

async function renderDemo(): Promise<HTMLElement> {
    const view = renderToContainer(() => <LabPricePathsDemo />)
    document.body.appendChild(view)
    attached.push(view)
    await settle()

    return view
}

async function pick(view: HTMLElement, name: string): Promise<void> {
    const matches = [...view.querySelectorAll("button")].filter((button) => button.textContent?.includes(name))
    matches[matches.length - 1]?.click()
    await settle()
}

describe("the price paths demo", () => {
    it("asks for the ride first with the chart and the frame hidden", async () => {
        const view = await renderDemo()

        expect(
            view.querySelector('[role="radiogroup"][aria-labelledby="lab-price-paths-ride-question"]'),
        ).not.toBeNull()
        expect(view.querySelector("svg")).toBeNull()
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-price-paths-frame-question"]')).toBeNull()
    })

    it("reveals both rides and the frame question after a ride pick", async () => {
        const view = await renderDemo()

        await pick(view, "Ride the dip first")
        expect(view.querySelector("svg")).not.toBeNull()
        expect(view.textContent).toContain("your ride")
        expect(view.textContent).toContain("the other ride")
        expect(
            view.querySelector('[role="radiogroup"][aria-labelledby="lab-price-paths-frame-question"]'),
        ).not.toBeNull()
        expect(document.activeElement?.textContent).toContain("Judge this year alone")
    })

    it("names the shared close and the felt gap after the frame pick", async () => {
        const view = await renderDemo()

        await pick(view, "Ride the dip first")
        await pick(view, "Judge this year alone")
        expect(view.textContent).toContain("67.1")
        expect(view.textContent).toContain("felt value")
        expect(view.textContent).toContain("Loss aversion")
        expect(view.textContent).toContain("1.55")
        expect(view.textContent).toContain("0.40")
    })

    it("washes the dip out in a broad frame", async () => {
        const view = await renderDemo()

        await pick(view, "Ride the climb first")
        await pick(view, "Judge both years together")
        expect(view.textContent).toContain("washes out")
        expect(view.textContent).toContain("73.81")
        expect(view.textContent).toContain("The second year is shared")
        expect(view.textContent).toContain("46.97")
    })

    it("restarts cleanly on Start over", async () => {
        const view = await renderDemo()

        await pick(view, "Ride the climb first")
        await pick(view, "Judge this year alone")
        expect(view.querySelector("svg")).not.toBeNull()

        await pick(view, "Start over")
        await settle()
        expect(view.querySelector("svg")).toBeNull()
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-price-paths-frame-question"]')).toBeNull()
        expect(document.activeElement?.textContent).toContain("Ride the climb first")
    })

    it("offers the ride as one labelled group with nothing checked at first", async () => {
        const view = await renderDemo()

        const group = view.querySelector('[role="radiogroup"][aria-labelledby="lab-price-paths-ride-question"]')
        if (!(group instanceof HTMLElement)) {
            throw new Error("missing ride radio group")
        }
        const options = [...group.querySelectorAll('button[role="radio"]')]
        expect(options.map((option) => option.textContent?.trim())).toEqual([
            "Ride the climb first",
            "Ride the dip first",
        ])
        for (const option of options) {
            expect(option.getAttribute("aria-checked")).toBe("false")
        }
    })
})
