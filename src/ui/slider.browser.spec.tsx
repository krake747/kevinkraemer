import type { JSX } from "@solidjs/web"
import { renderToContainer } from "@testing/render"
import { createAgent } from "@ui-sdk/solid/agent"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { createSignal } from "solid-js"
import { afterEach, describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser/context"

const agent = createAgent()

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

const settle = async () => {
    for (let round = 0; round < 5; round++) {
        await tick()
    }
}

const attached: HTMLElement[] = []

afterEach(() => {
    for (const node of attached.splice(0)) {
        node.remove()
    }
})

function renderAttached(renderView: () => JSX.Element) {
    const view = renderToContainer(renderView)
    document.body.appendChild(view)
    attached.push(view)

    return view
}

const formatLevel = (value: number) => value.toFixed(2)

function LevelFrame() {
    const [level, setLevel] = createSignal(0.5)

    return (
        <Field>
            <Slider
                value={level()}
                min={0}
                max={1}
                step={0.01}
                format={formatLevel}
                onValueChange={(next) => {
                    if (typeof next === "number") {
                        setLevel(next)
                    }
                }}
            >
                <div class="flex items-baseline justify-between gap-2">
                    <FieldLabel>Signal</FieldLabel>
                    <SliderValue />
                </div>
                <SliderControl>
                    <SliderTrack>
                        <SliderIndicator />
                        <SliderThumb />
                    </SliderTrack>
                </SliderControl>
            </Slider>
        </Field>
    )
}

function VolumeFrame() {
    return (
        <Slider defaultValue={50}>
            <SliderValue />
            <SliderControl>
                <SliderTrack>
                    <SliderIndicator />
                    <SliderThumb aria-label="Volume" />
                </SliderTrack>
            </SliderControl>
        </Slider>
    )
}

function rangeInput(view: HTMLElement): HTMLInputElement {
    const input = view.querySelector('input[type="range"]')
    if (!(input instanceof HTMLInputElement)) {
        throw new Error("the slider has no range input")
    }

    return input
}

describe("the slider frame", () => {
    it("names the thumb from its label and shows the formatted value", async () => {
        const view = renderAttached(() => <LevelFrame />)
        await settle()

        expect(rangeInput(view).labels?.[0]?.textContent).toBe("Signal")
        expect(rangeInput(view).getAttribute("aria-valuetext")).toBe("0.50")
        expect(view.querySelector('[data-slot="slider-value"]')?.textContent).toBe("0.50")
    })

    it("matches the documented volume composition", async () => {
        const view = renderAttached(() => <VolumeFrame />)
        await settle()

        expect(rangeInput(view).getAttribute("aria-label")).toBe("Volume")
        expect(view.querySelector('[data-slot="slider-value"]')?.textContent).toBe("50")
        expect(view.querySelector('[data-slot="slider-control"]')).not.toBeNull()
        expect(view.querySelector('[data-slot="slider-track"]')).not.toBeNull()
        expect(view.querySelector('[data-slot="slider-indicator"]')).not.toBeNull()
    })

    it("moves one step with an arrow key and updates the readout", async () => {
        const view = renderAttached(() => <LevelFrame />)
        await settle()

        rangeInput(view).focus()
        await userEvent.keyboard("{ArrowRight}")
        await settle()

        expect(view.querySelector('[data-slot="slider-value"]')?.textContent).toBe("0.51")
        expect(rangeInput(view).getAttribute("aria-valuetext")).toBe("0.51")
    })

    it("focuses the thumb when its label is pressed", async () => {
        const view = renderAttached(() => <LevelFrame />)
        await settle()

        view.querySelector("label")?.click()
        await settle()

        expect(document.activeElement).toBe(rangeInput(view))
    })

    it("lets an agent find it by name and set its value", async () => {
        const view = renderAttached(() => <LevelFrame />)
        await settle()

        const entry = agent
            .snapshot()
            .filter((next) => !next.offPage)
            .find((next) => next.label === "Signal")
        expect(entry?.actions).toContain("setValue")

        const result = await agent.act({ steps: [{ ref: "Signal", action: "setValue", args: [0.75] }] })
        await settle()

        expect(result.error?.message).toBeUndefined()
        expect(result.ok).toBe(true)
        expect(view.querySelector('[data-slot="slider-value"]')?.textContent).toBe("0.75")
        expect(rangeInput(view).getAttribute("aria-valuetext")).toBe("0.75")
    })
})
