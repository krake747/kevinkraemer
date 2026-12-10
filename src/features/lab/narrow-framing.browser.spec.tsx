import { LabNarrowFramingDemo } from "@features/lab/narrow-framing"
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

async function renderFraming(): Promise<HTMLElement> {
    const view = renderToContainer(() => <LabNarrowFramingDemo />)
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

describe("the framing demo", () => {
    it("plays gains first, then losses, then reads the pair back", async () => {
        const view = await renderFraming()

        await pick(view, "Take €2,400 sure")
        expect(view.textContent).toContain("Lose €7,500 for sure")
        expect(document.activeElement?.textContent).toContain("Lose €7,500 sure")

        await pick(view, "Risk the 75% loss")
        expect(view.textContent).toContain("You: Take €2,400 sure")
        expect(view.textContent).toContain("You: Risk the 75% loss")
        expect(view.textContent).toContain("Most people: Take €2,400 sure")
        expect(view.textContent).toContain("Most people: Risk the 75% loss")
        expect(view.textContent).toContain("what most people pick")
    })

    it("reveals the dominated bundle with the hundred euro gap", async () => {
        const view = await renderFraming()

        await pick(view, "Take €2,400 sure")
        await pick(view, "Risk the 75% loss")
        expect(view.textContent).toContain("Bundle E")
        expect(view.textContent).toContain("Bundle F")
        expect(view.textContent).toContain("€100 more with 25% chance")
        expect(view.textContent).toContain("Your two answers add up to E")
    })

    it("names the rejected pair when it builds bundle F", async () => {
        const view = await renderFraming()

        const first = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the 25% gain"),
        )
        first?.click()
        await settle()
        await pick(view, "Lose €7,500 sure")
        expect(view.textContent).toContain("the pair most people reject")
        expect(view.textContent).toContain("Your two answers add up to F")
    })

    it("names the safe pair when it builds neither bundle", async () => {
        const view = await renderFraming()

        await pick(view, "Take €2,400 sure")
        await pick(view, "Lose €7,500 sure")
        expect(view.textContent).toContain("a sure loss of €5,100")
        expect(view.textContent).toContain("built neither bundle")
    })

    it("restarts cleanly on Start over", async () => {
        const view = await renderFraming()

        await pick(view, "Take €2,400 sure")
        await pick(view, "Risk the 75% loss")
        expect(view.textContent).toContain("Most people:")

        await pick(view, "Start over")
        await settle()
        expect(view.textContent).not.toContain("Most people:")
        expect(view.textContent).not.toContain("Bundle E")
        expect(document.activeElement?.textContent).toContain("Take €2,400 sure")
    })

    it("offers each question as one labelled group with nothing checked at first", async () => {
        const view = await renderFraming()

        const firstGroup = view.querySelector('[role="radiogroup"][aria-labelledby="lab-framing-first-question"]')
        if (!(firstGroup instanceof HTMLElement)) {
            throw new Error("missing first radio group")
        }
        const options = [...firstGroup.querySelectorAll('button[role="radio"]')]
        expect(options.map((option) => option.textContent?.trim())).toEqual(["Take €2,400 sure", "Risk the 25% gain"])
        for (const option of options) {
            expect(option.getAttribute("aria-checked")).toBe("false")
        }
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-framing-second-question"]')).toBeNull()

        await pick(view, "Take €2,400 sure")
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-framing-second-question"]')).not.toBeNull()
    })
})
