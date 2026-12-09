import { formatEuro } from "@features/lab/format"
import { StackRow } from "@pattern/stack"
import { Button } from "@ui/button"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { Show, createEffect, createMemo, createSignal } from "solid-js"

type BetPick = "sure" | "gamble"

export function LabDemoBet() {
    const [gains, setGains] = createSignal<BetPick | null>(null)
    const [losses, setLosses] = createSignal<BetPick | null>(null)
    const stage = () => (gains() === null ? "gains" : "losses")
    const done = () => gains() !== null && losses() !== null
    let question: HTMLDivElement | undefined

    createEffect(
        () => stage(),
        (current, previous) => {
            if (previous === undefined || current !== "losses") {
                return
            }
            question?.querySelector("button")?.focus()
        },
    )

    const restart = () => {
        setGains(null)
        setLosses(null)
    }

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <Show
                    when={stage() === "gains"}
                    fallback={
                        <div ref={question}>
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
                    }
                >
                    <div ref={question}>
                        <p class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                            A coin flip pays €1,000 on heads and nothing on tails. You can also take €500 for sure.
                        </p>
                        <div class="mt-3 flex flex-wrap gap-2">
                            <Button
                                variant={gains() === "sure" ? "primary" : "secondary"}
                                onClick={() => setGains("sure")}
                            >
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
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3">
                        <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            {gains() === "sure" && losses() === "gamble"
                                ? "You picked the sure gain and the risky loss, which is the pattern prospect theory predicts."
                                : "Your picks do not match that pattern. The curve below is steep below zero and flat above it."}
                        </p>
                        <p>
                            <Button variant="ghost" onClick={restart}>
                                Start over
                            </Button>
                        </p>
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
