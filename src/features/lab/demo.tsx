import { formatEuro } from "@features/lab/format"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Button, button } from "@ui/button"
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
        return "That is the classic pattern: cautious with gains, bold to avoid a sure loss."
    }
    if (gains === "sure" && losses === "sure") {
        return "Cautious both ways. Most people switch on the loss and risk the flip rather than lock in a sure €500 loss."
    }
    if (gains === "gamble" && losses === "gamble") {
        return "Bold both ways. Most people lock in the sure €500 gain and only gamble to avoid the loss."
    }

    return "Mirror image of the classic pattern. Most people do the opposite: take the sure gain, risk the flip on the loss."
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
                    <p class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                        A coin flip pays €1,000 on heads and nothing on tails. You can also take €500 for sure.
                    </p>
                    <div class="mt-3 flex flex-wrap gap-2">
                        <Button variant={gains() === "sure" ? "primary" : "secondary"} onClick={() => setGains("sure")}>
                            Take €500 sure
                        </Button>
                        <Button
                            variant={gains() === "gamble" ? "primary" : "secondary"}
                            onClick={() => setGains("gamble")}
                        >
                            Risk the flip
                        </Button>
                    </div>
                </div>
                <Show when={gains() !== null}>
                    <div ref={lossesQuestion}>
                        <p class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                            Now the other way round: a sure loss of €500, or a coin flip to lose €1,000.
                        </p>
                        <div class="mt-3 flex flex-wrap gap-2">
                            <Button
                                variant={losses() === "sure" ? "primary" : "secondary"}
                                onClick={() => setLosses("sure")}
                            >
                                Lose €500 sure
                            </Button>
                            <Button
                                variant={losses() === "gamble" ? "primary" : "secondary"}
                                onClick={() => setLosses("gamble")}
                            >
                                Risk the flip
                            </Button>
                        </div>
                    </div>
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3 border-t border-kk-line pt-4">
                        <div>
                            <PanelLabel>result</PanelLabel>
                            <dl class="flex flex-col gap-1 font-sans text-sm/relaxed">
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Gains, you:</dt>
                                    <dd class="text-stone-900 dark:text-stone-100">{gainsLabel()}</dd>
                                    <dd class="text-stone-600 dark:text-stone-400">Classic: Take €500 sure</dd>
                                </div>
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Losses, you:</dt>
                                    <dd class="text-stone-900 dark:text-stone-100">{lossesLabel()}</dd>
                                    <dd class="text-stone-600 dark:text-stone-400">Classic: Risk the flip</dd>
                                </div>
                            </dl>
                        </div>
                        <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            {verdict()} Both pairs average €500, so the split shows the curve, not the arithmetic.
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

export function LabDemoFrame() {
    const [frame, setFrame] = createSignal<"gain" | "loss">("gain")

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <div class="flex flex-wrap gap-2">
                    <Button variant={frame() === "gain" ? "primary" : "secondary"} onClick={() => setFrame("gain")}>
                        Gain frame
                    </Button>
                    <Button variant={frame() === "loss" ? "primary" : "secondary"} onClick={() => setFrame("loss")}>
                        Loss frame
                    </Button>
                </div>
                <output aria-live="polite" class="font-mono text-xl tracking-tight text-stone-900 dark:text-stone-100">
                    {frame() === "gain" ? "This fund gained in 7 of 10 years" : "This fund lost in 3 of 10 years"}
                </output>
                <p class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                    Both versions describe the same fund.
                </p>
            </div>
        </StackRow>
    )
}

export function LabDemoReference() {
    const [expected, setExpected] = createSignal(1000)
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
