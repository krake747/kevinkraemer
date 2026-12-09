import { LabDemoBet, LabDemoFrame, LabDemoReference } from "@features/lab/demo"
import { renderToContainer } from "@testing/render"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser/context"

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

async function renderBet(): Promise<HTMLElement> {
    const view = renderToContainer(() => <LabDemoBet />)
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

describe("the bet demo", () => {
    it("plays gains first, then losses, then reads the pair back", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        expect(view.textContent).toContain("other way round")
        expect(document.activeElement?.textContent).toContain("Lose €500 sure")

        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("Gains, you:")
        expect(view.textContent).toContain("Losses, you:")
        expect(view.textContent).toContain("Classic: Take €500 sure")
        expect(view.textContent).toContain("Classic: Risk the flip")
        expect(view.textContent).toContain("classic pattern")
        expect(view.querySelector('a[href="#lab-curve"]')?.textContent).toContain("See it on the curve")
    })

    it("names the cautious miss when both picks play safe", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("Cautious both ways")
    })

    it("names the bold miss when both picks gamble", async () => {
        const view = await renderBet()

        const first = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the flip"),
        )
        first?.click()
        await settle()
        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("Bold both ways")
    })

    it("names the mirror image when the pair runs opposite", async () => {
        const view = await renderBet()

        const first = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the flip"),
        )
        first?.click()
        await settle()
        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("Mirror image")
    })

    it("updates the verdict when a pick changes and restarts cleanly", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("classic pattern")

        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("Cautious both ways")

        await pick(view, "Start over")
        await settle()
        expect(view.textContent).not.toContain("Gains, you:")
        expect(view.textContent).not.toContain("other way round")
        expect(document.activeElement?.textContent).toContain("Take €500 sure")
    })
})

describe("the frame demo", () => {
    it("swaps the sentence without changing the math", async () => {
        const view = renderToContainer(() => <LabDemoFrame />)
        await settle()
        expect(view.textContent).toContain("7 of 10")

        const loss = [...view.querySelectorAll("button")].find((button) => button.textContent === "Loss frame")
        loss?.click()
        await settle()
        expect(view.textContent).toContain("3 of 10")
    })
})

describe("the reference demo", () => {
    it("states the bonus against expectation in plain words", async () => {
        const view = renderToContainer(() => <LabDemoReference />)
        document.body.appendChild(view)
        attached.push(view)
        await settle()

        const line = () => view.querySelector('[aria-live="polite"]')?.textContent
        expect(line()).toBe("You expected €1,000 and received €1,000, so it feels like neither a gain nor a loss.")

        const rangeInput = () => {
            const input = view.querySelector('input[type="range"]')
            if (!(input instanceof HTMLInputElement)) {
                throw new Error("the reference demo has no slider")
            }

            return input
        }
        const press = async (key: string, times: number) => {
            for (let count = 0; count < times; count++) {
                rangeInput().focus()
                await userEvent.keyboard(key)
                await settle()
            }
        }
        await press("{ArrowLeft}", 5)
        expect(line()).toBe("You expected €500 and received €1,000, so it feels like a €500 gain.")

        await press("{ArrowRight}", 10)
        expect(line()).toBe("You expected €1,500 and received €1,000, so it feels like a €500 loss.")
    })
})
