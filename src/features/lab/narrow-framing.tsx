import {
    BROAD_BUNDLE,
    NARROW_BUNDLE,
    bundleGap,
    combineBundle,
    sameBundle,
    type FrameBundle,
    type FramePick,
} from "@core/lab/framing"
import { LabDemoResult, betOption } from "@features/lab/demo"
import { formatEuro } from "@features/lab/format"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Radio, RadioGroup } from "@ui-sdk/solid/radio"
import { Button } from "@ui/button"
import { Show, createEffect, createSignal } from "solid-js"

const NARROW_GAP = bundleGap(NARROW_BUNDLE, BROAD_BUNDLE)

function firstChoice(pick: FramePick): string {
    if (pick === "sure") {
        return "Take €2,400 sure"
    }

    return "Risk the 25% gain"
}

function secondChoice(pick: FramePick): string {
    if (pick === "sure") {
        return "Lose €7,500 sure"
    }

    return "Risk the 75% loss"
}

function framingVerdict(first: FramePick, second: FramePick): string {
    if (first === "sure" && second === "gamble") {
        return "You picked what most people pick: the sure gain and the risky loss."
    }
    if (first === "gamble" && second === "sure") {
        return "You picked the pair most people reject: the risky gain and the sure loss."
    }
    if (first === "sure" && second === "sure") {
        return "You played it safe both times: a sure loss of €5,100, €2,400 minus €7,500."
    }

    return "You took the risk both times: a 25% chance of €10,000 and a 75% chance of minus €10,000."
}

export function LabNarrowFramingDemo() {
    const [first, setFirst] = createSignal<FramePick | null>(null)
    const [second, setSecond] = createSignal<FramePick | null>(null)
    const done = () => first() !== null && second() !== null
    let firstQuestion: HTMLDivElement | undefined
    let secondQuestion: HTMLDivElement | undefined

    createEffect(
        () => first(),
        (current, previous) => {
            if (previous === undefined) {
                return
            }
            if (current !== null && secondQuestion !== undefined) {
                secondQuestion.querySelector("button")?.focus()
            }
            if (current === null && firstQuestion !== undefined) {
                firstQuestion.querySelector("button")?.focus()
            }
        },
    )

    const restart = () => {
        setFirst(null)
        setSecond(null)
    }

    const firstLabel = () => {
        const pick = first()
        if (pick === null) {
            return ""
        }

        return firstChoice(pick)
    }

    const secondLabel = () => {
        const pick = second()
        if (pick === null) {
            return ""
        }

        return secondChoice(pick)
    }

    const verdict = () => {
        const firstPick = first()
        const secondPick = second()
        if (firstPick === null || secondPick === null) {
            return ""
        }

        return framingVerdict(firstPick, secondPick)
    }

    const yours = (): FrameBundle | null => {
        const firstPick = first()
        const secondPick = second()
        if (firstPick === null || secondPick === null) {
            return null
        }

        return combineBundle(firstPick, secondPick)
    }

    const builtNarrow = () => {
        const bundle = yours()
        if (bundle === null) {
            return false
        }

        return sameBundle(bundle, NARROW_BUNDLE)
    }

    const builtBroad = () => {
        const bundle = yours()
        if (bundle === null) {
            return false
        }

        return sameBundle(bundle, BROAD_BUNDLE)
    }

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <div ref={firstQuestion}>
                    <p
                        id="lab-framing-first-question"
                        class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                    >
                        Take €2,400 for sure, or take a 25% chance of €10,000 and nothing otherwise.
                    </p>
                    <RadioGroup
                        value={first()}
                        onValueChange={(value) => {
                            if (value === "sure" || value === "gamble") {
                                setFirst(value)
                            }
                        }}
                        aria-labelledby="lab-framing-first-question"
                        class="mt-3 flex flex-wrap gap-2"
                    >
                        <Radio value="sure" class={betOption}>
                            Take €2,400 sure
                        </Radio>
                        <Radio value="gamble" class={betOption}>
                            Risk the 25% gain
                        </Radio>
                    </RadioGroup>
                </div>
                <Show when={first() !== null}>
                    <div ref={secondQuestion}>
                        <p
                            id="lab-framing-second-question"
                            class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                        >
                            Lose €7,500 for sure, or take a 75% chance of losing €10,000 and nothing otherwise.
                        </p>
                        <RadioGroup
                            value={second()}
                            onValueChange={(value) => {
                                if (value === "sure" || value === "gamble") {
                                    setSecond(value)
                                }
                            }}
                            aria-labelledby="lab-framing-second-question"
                            class="mt-3 flex flex-wrap gap-2"
                        >
                            <Radio value="sure" class={betOption}>
                                Lose €7,500 sure
                            </Radio>
                            <Radio value="gamble" class={betOption}>
                                Risk the 75% loss
                            </Radio>
                        </RadioGroup>
                    </div>
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3 border-t border-kk-line pt-4">
                        <LabDemoResult
                            first={firstLabel()}
                            firstMost="Take €2,400 sure"
                            second={secondLabel()}
                            secondMost="Risk the 75% loss"
                        />
                        <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            {verdict()}
                        </p>
                        <div id="lab-reveal" class="flex scroll-mt-24 flex-col gap-3 border-t border-kk-line pt-4">
                            <PanelLabel>the bundle your answers built</PanelLabel>
                            <dl class="flex flex-col gap-1 font-sans text-sm/relaxed">
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Bundle E</dt>
                                    <dd class="text-stone-900 tabular-nums dark:text-stone-100">
                                        {`25% ${formatEuro(NARROW_BUNDLE.win)}, 75% ${formatEuro(NARROW_BUNDLE.lose)}`}
                                    </dd>
                                </div>
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Bundle F</dt>
                                    <dd class="text-stone-900 tabular-nums dark:text-stone-100">
                                        {`25% ${formatEuro(BROAD_BUNDLE.win)}, 75% ${formatEuro(BROAD_BUNDLE.lose)}`}
                                    </dd>
                                </div>
                            </dl>
                            <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                {`Bundle F pays ${formatEuro(NARROW_GAP.win)} more with 25% chance and ${formatEuro(NARROW_GAP.lose)} more with 75% chance. Everybody prefers F over E.`}
                            </p>
                            <Show when={builtNarrow()}>
                                <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                    Your two answers add up to E. The modal pair builds the bundle everybody rejects.
                                </p>
                            </Show>
                            <Show when={builtBroad()}>
                                <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                    Your two answers add up to F, the bundle everybody prefers.
                                </p>
                            </Show>
                            <Show when={!builtNarrow() && !builtBroad()}>
                                <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                    Your two answers built neither bundle. The modal pair builds E.
                                </p>
                            </Show>
                        </div>
                        <div class="flex flex-wrap gap-2">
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
