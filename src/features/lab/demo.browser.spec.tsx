import { LabDemoBet, LabDemoReference } from "@features/lab/demo"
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

function requiredGroup(view: HTMLElement, labelledby: string): HTMLElement {
    const group = view.querySelector(`[role="radiogroup"][aria-labelledby="${labelledby}"]`)
    if (!(group instanceof HTMLElement)) {
        throw new Error(`missing radio group ${labelledby}`)
    }

    return group
}

function radioOptions(group: HTMLElement): Array<HTMLButtonElement> {
    const options: Array<HTMLButtonElement> = []
    for (const option of group.querySelectorAll('button[role="radio"]')) {
        if (!(option instanceof HTMLButtonElement)) {
            throw new Error("radio option is not a button")
        }
        options.push(option)
    }

    return options
}

function requiredPair(options: Array<HTMLButtonElement>): [HTMLButtonElement, HTMLButtonElement] {
    const first = options[0]
    const second = options[1]
    if (first === undefined || second === undefined || options.length !== 2) {
        throw new Error("expected exactly two radio options")
    }

    return [first, second]
}

describe("the bet demo", () => {
    it("plays gains first, then losses, then reads the pair back", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        expect(view.textContent).toContain("other way round")
        expect(document.activeElement?.textContent).toContain("Lose €500 sure")

        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("You: Take €500 sure")
        expect(view.textContent).toContain("You: Risk the flip")
        expect(view.textContent).toContain("Most people: Take €500 sure")
        expect(view.textContent).toContain("Most people: Risk the flip")
        expect(view.textContent).toContain("what most people pick")
        expect(view.textContent).toContain("Both choices are worth the same on average")
        expect(view.querySelector('a[href="#lab-curve"]')?.textContent).toContain("See it on the curve")
    })

    it("names the cautious miss when both picks play safe", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("played it safe both times")
    })

    it("names the bold miss when both picks gamble", async () => {
        const view = await renderBet()

        const first = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the flip"),
        )
        first?.click()
        await settle()
        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("took the risk both times")
    })

    it("names the opposite pick when the pair runs the other way", async () => {
        const view = await renderBet()

        const first = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the flip"),
        )
        first?.click()
        await settle()
        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("opposite of what most people pick")
    })

    it("updates the verdict when a pick changes and restarts cleanly", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("what most people pick")

        await pick(view, "Lose €500 sure")
        expect(view.textContent).toContain("played it safe both times")

        await pick(view, "Start over")
        await settle()
        expect(view.textContent).not.toContain("Most people:")
        expect(view.textContent).not.toContain("other way round")
        expect(document.activeElement?.textContent).toContain("Take €500 sure")
    })

    it("offers each question as one labelled group with nothing checked at first", async () => {
        const view = await renderBet()

        const gainsGroup = requiredGroup(view, "lab-bet-gains-question")
        const gainsOptions = radioOptions(gainsGroup)
        expect(gainsOptions.map((option) => option.textContent?.trim())).toEqual(["Take €500 sure", "Risk the flip"])
        for (const option of gainsOptions) {
            expect(option.getAttribute("aria-checked")).toBe("false")
            expect(option.hasAttribute("data-checked")).toBe(false)
        }
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-bet-losses-question"]')).toBeNull()
        expect(gainsGroup.querySelector("[data-slot='radio-indicator']")).toBeNull()

        await pick(view, "Take €500 sure")
        const lossesGroup = requiredGroup(view, "lab-bet-losses-question")
        const lossesOptions = radioOptions(lossesGroup)
        expect(lossesOptions.map((option) => option.textContent?.trim())).toEqual(["Lose €500 sure", "Risk the flip"])
        for (const option of lossesOptions) {
            expect(option.getAttribute("aria-checked")).toBe("false")
        }
        expect(lossesGroup.querySelector("[data-slot='radio-indicator']")).toBeNull()
    })

    it("marks only the chosen option as checked", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        const [sure, gamble] = requiredPair(radioOptions(requiredGroup(view, "lab-bet-gains-question")))
        expect(sure.getAttribute("aria-checked")).toBe("true")
        expect(gamble.getAttribute("aria-checked")).toBe("false")

        const firstGamble = [...view.querySelectorAll("button")].find((button) =>
            button.textContent?.includes("Risk the flip"),
        )
        firstGamble?.click()
        await settle()
        expect(sure.getAttribute("aria-checked")).toBe("false")
        expect(gamble.getAttribute("aria-checked")).toBe("true")
    })

    it("selects with arrow keys and Space", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        const [sure, gamble] = requiredPair(radioOptions(requiredGroup(view, "lab-bet-losses-question")))
        expect(sure.getAttribute("aria-checked")).toBe("false")
        expect(gamble.getAttribute("aria-checked")).toBe("false")
        expect(document.activeElement?.textContent).toContain("Lose €500 sure")

        sure.focus()
        await settle()
        await userEvent.keyboard(" ")
        await settle()
        expect(sure.getAttribute("aria-checked")).toBe("true")
        expect(gamble.getAttribute("aria-checked")).toBe("false")

        await userEvent.keyboard("{ArrowRight}")
        await settle()
        expect(document.activeElement?.textContent).toContain("Risk the flip")
        expect(sure.getAttribute("aria-checked")).toBe("false")
        expect(gamble.getAttribute("aria-checked")).toBe("true")

        await userEvent.keyboard("{ArrowLeft}")
        await settle()
        expect(document.activeElement?.textContent).toContain("Lose €500 sure")
        expect(sure.getAttribute("aria-checked")).toBe("true")
        expect(gamble.getAttribute("aria-checked")).toBe("false")
        expect(view.textContent).toContain("other way round")
    })

    it("leaves the choice unchanged with Enter", async () => {
        const view = await renderBet()

        const [sure] = requiredPair(radioOptions(requiredGroup(view, "lab-bet-gains-question")))
        sure.focus()
        await settle()
        await userEvent.keyboard("{Enter}")
        await settle()
        expect(sure.getAttribute("aria-checked")).toBe("false")
        expect(view.textContent).not.toContain("other way round")
    })

    it("clears every checked state on Start over", async () => {
        const view = await renderBet()

        await pick(view, "Take €500 sure")
        await pick(view, "Risk the flip")
        expect(view.textContent).toContain("Most people:")

        await pick(view, "Start over")
        await settle()
        const gainsOptions = radioOptions(requiredGroup(view, "lab-bet-gains-question"))
        for (const option of gainsOptions) {
            expect(option.getAttribute("aria-checked")).toBe("false")
            expect(option.hasAttribute("data-checked")).toBe(false)
        }
        expect(view.querySelector('[role="radiogroup"][aria-labelledby="lab-bet-losses-question"]')).toBeNull()
    })
})

describe("the reference demo", () => {
    it("opens on a felt loss and states the bonus against expectation in plain words", async () => {
        const view = renderToContainer(() => <LabDemoReference />)
        document.body.appendChild(view)
        attached.push(view)
        await settle()

        const line = () => view.querySelector('[aria-live="polite"]')?.textContent
        expect(line()).toBe("You expected €2,000 and received €1,000, so it feels like a €1,000 loss.")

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
        await press("{ArrowLeft}", 10)
        expect(line()).toBe("You expected €1,000 and received €1,000, so it feels like neither a gain nor a loss.")

        await press("{ArrowLeft}", 5)
        expect(line()).toBe("You expected €500 and received €1,000, so it feels like a €500 gain.")
    })
})
