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

describe("the bet demo", () => {
    it("plays gains first, then losses, then reads the pair back", async () => {
        const view = renderToContainer(() => <LabDemoBet />)
        document.body.appendChild(view)
        attached.push(view)
        await settle()

        view.querySelector("button")?.click()
        await settle()
        expect(view.textContent).toContain("other way round")
        expect(document.activeElement?.textContent).toContain("Lose €500 sure")

        const buttons = [...view.querySelectorAll("button")]
        buttons[buttons.length - 1]?.click()
        await settle()
        expect(view.textContent).toContain("pattern prospect theory predicts")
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
    it("lands on expectation at first, then reads a loss when hopes rise", async () => {
        const view = renderToContainer(() => <LabDemoReference />)
        await settle()
        expect(view.textContent).toContain("no gain, no loss")

        const input = view.querySelector('input[type="range"]')
        if (!(input instanceof HTMLInputElement)) {
            throw new Error("the reference demo has no slider")
        }
        input.focus()
        await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}")
        await settle()
        expect(view.textContent).toContain("loss")
    })
})
