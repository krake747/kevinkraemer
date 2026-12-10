import { formatEuro } from "@features/lab/format"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Radio, RadioGroup } from "@ui-sdk/solid/radio"
import { Button, button } from "@ui/button"
import { cva } from "@ui/cva.config"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { Show, createEffect, createMemo, createSignal } from "solid-js"

type BetPick = "sure" | "gamble"

function gainsChoice(pick: BetPick): string {
    if (pick === "sure") {
        return "Take €500 sure"
    }

    return "Risk the flip"
}

function lossesChoice(pick: BetPick): string {
    if (pick === "sure") {
        return "Lose €500 sure"
    }

    return "Risk the flip"
}

function betVerdict(gains: BetPick, losses: BetPick): string {
    if (gains === "sure" && losses === "gamble") {
        return "You picked what most people pick: the sure gain and the risky loss."
    }
    if (gains === "sure" && losses === "sure") {
        return "You played it safe both times. Most people risk the flip on the loss instead of accepting a sure loss."
    }
    if (gains === "gamble" && losses === "gamble") {
        return "You took the risk both times. Most people take the sure gain instead of a coin flip."
    }

    return "You picked the opposite of what most people pick: the risky gain and the sure loss."
}

const betOption = cva({
    composes: button,
    base: "data-checked:border-0 data-checked:bg-stone-900 data-checked:text-stone-100 data-checked:hover:border-transparent data-checked:hover:bg-stone-700 data-checked:hover:text-stone-100 dark:data-checked:bg-stone-100 dark:data-checked:text-stone-950 dark:data-checked:hover:bg-white dark:data-checked:hover:text-stone-950",
    defaultVariants: { variant: "secondary" },
})

export function LabDemoResult(props: { first: string; firstMost: string; second: string; secondMost: string }) {
    return (
        <div>
            <PanelLabel>result</PanelLabel>
            <dl class="flex flex-col gap-1 font-sans text-sm/relaxed">
                <div class="flex flex-wrap gap-x-2">
                    <dt class="text-stone-600 dark:text-stone-400">Gains</dt>
                    <dd class="text-stone-900 dark:text-stone-100">You: {props.first}</dd>
                    <dd class="text-stone-600 dark:text-stone-400">Most people: {props.firstMost}</dd>
                </div>
                <div class="flex flex-wrap gap-x-2">
                    <dt class="text-stone-600 dark:text-stone-400">Losses</dt>
                    <dd class="text-stone-900 dark:text-stone-100">You: {props.second}</dd>
                    <dd class="text-stone-600 dark:text-stone-400">Most people: {props.secondMost}</dd>
                </div>
            </dl>
        </div>
    )
}

export function LabDemoBet() {
    const [gains, setGains] = createSignal<BetPick | null>(null)
    const [losses, setLosses] = createSignal<BetPick | null>(null)
    const done = () => gains() !== null && losses() !== null
    let gainsQuestion: HTMLDivElement | undefined
    let lossesQuestion: HTMLDivElement | undefined

    createEffect(
        () => gains(),
        (current, previous) => {
            if (previous === undefined) {
                return
            }
            if (current !== null && lossesQuestion !== undefined) {
                lossesQuestion.querySelector("button")?.focus()
            }
            if (current === null && gainsQuestion !== undefined) {
                gainsQuestion.querySelector("button")?.focus()
            }
        },
    )

    const restart = () => {
        setGains(null)
        setLosses(null)
    }

    const gainsLabel = () => {
        const pick = gains()
        if (pick === null) {
            return ""
        }

        return gainsChoice(pick)
    }

    const lossesLabel = () => {
        const pick = losses()
        if (pick === null) {
            return ""
        }

        return lossesChoice(pick)
    }

    const verdict = () => {
        const first = gains()
        const second = losses()
        if (first === null || second === null) {
            return ""
        }

        return betVerdict(first, second)
    }

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <div ref={gainsQuestion}>
                    <p id="lab-bet-gains-question" class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                        A coin flip pays €1,000 on heads and nothing on tails. You can also take €500 for sure.
                    </p>
                    <RadioGroup
                        value={gains()}
                        onValueChange={(value) => {
                            if (value === "sure" || value === "gamble") {
                                setGains(value)
                            }
                        }}
                        aria-labelledby="lab-bet-gains-question"
                        class="mt-3 flex flex-wrap gap-2"
                    >
                        <Radio value="sure" class={betOption()}>
                            Take €500 sure
                        </Radio>
                        <Radio value="gamble" class={betOption()}>
                            Risk the flip
                        </Radio>
                    </RadioGroup>
                </div>
                <Show when={gains() !== null}>
                    <div ref={lossesQuestion}>
                        <p
                            id="lab-bet-losses-question"
                            class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                        >
                            Now the other way round: lose €500 for sure, or flip a coin and lose €1,000 on heads and
                            nothing on tails.
                        </p>
                        <RadioGroup
                            value={losses()}
                            onValueChange={(value) => {
                                if (value === "sure" || value === "gamble") {
                                    setLosses(value)
                                }
                            }}
                            aria-labelledby="lab-bet-losses-question"
                            class="mt-3 flex flex-wrap gap-2"
                        >
                            <Radio value="sure" class={betOption()}>
                                Lose €500 sure
                            </Radio>
                            <Radio value="gamble" class={betOption()}>
                                Risk the flip
                            </Radio>
                        </RadioGroup>
                    </div>
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3 border-t border-kk-line pt-4">
                        <LabDemoResult
                            first={gainsLabel()}
                            firstMost="Take €500 sure"
                            second={lossesLabel()}
                            secondMost="Risk the flip"
                        />
                        <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            {verdict()} Both choices are worth the same on average: €500 in the first question, minus
                            €500 in the second.
                        </p>
                        <div class="flex flex-wrap gap-2">
                            <a href="#lab-curve" class={button({ variant: "secondary" })}>
                                See it on the curve
                            </a>
                            <Button variant="secondary" onClick={restart}>
                                Start over
                            </Button>
                        </div>
                    </div>
                </Show>
            </div>
        </StackRow>
    )
}

export function LabDemoReference() {
    const [expected, setExpected] = createSignal(2000)
    const delta = createMemo(() => 1000 - expected())
    const verdict = createMemo(() => {
        const gap = delta()
        if (gap > 0) {
            return `You expected ${formatEuro(expected())} and received ${formatEuro(1000)}, so it feels like a ${formatEuro(gap)} gain.`
        }
        if (gap < 0) {
            return `You expected ${formatEuro(expected())} and received ${formatEuro(1000)}, so it feels like a ${formatEuro(-gap)} loss.`
        }

        return `You expected ${formatEuro(expected())} and received ${formatEuro(1000)}, so it feels like neither a gain nor a loss.`
    })

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <Field>
                    <Slider
                        value={expected()}
                        min={0}
                        max={3000}
                        step={100}
                        format={(value) => formatEuro(value)}
                        onValueChange={(next) => {
                            if (typeof next === "number") {
                                setExpected(next)
                            }
                        }}
                    >
                        <div class="flex items-baseline justify-between gap-2">
                            <FieldLabel>Expected bonus</FieldLabel>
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
                <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                    {verdict()}
                </p>
            </div>
        </StackRow>
    )
}
