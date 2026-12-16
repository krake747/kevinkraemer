import {
    BROAD_BUNDLE,
    NARROW_BUNDLE,
    bundleGap,
    combineBundle,
    sameBundle,
    type FrameBundle,
    type FramePick,
} from "@core/lab/framing"
import { betOption } from "@features/lab/demo"
import { formatEuro } from "@features/lab/format"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Radio, RadioGroup } from "@ui-sdk/solid/radio"
import { Button } from "@ui/button"
import { Show, createEffect, createSignal } from "solid-js"

type BroadPick = "E" | "F"

const NARROW_GAP = bundleGap(NARROW_BUNDLE, BROAD_BUNDLE)

function bundleLine(bundle: FrameBundle): string {
    return `25% ${formatEuro(bundle.win)}, 75% ${formatEuro(bundle.lose)}`
}

type BuiltKind = "E" | "F" | "neither"

function builtKind(bundle: FrameBundle): BuiltKind {
    if (sameBundle(bundle, NARROW_BUNDLE)) {
        return "E"
    }
    if (sameBundle(bundle, BROAD_BUNDLE)) {
        return "F"
    }

    return "neither"
}

const SHOWDOWN_VERDICTS: Record<`${BuiltKind}-${BroadPick}`, string> = {
    "E-F": "Your two answers add up to E, but you just picked F. Everybody prefers F over E, since F pays more in both states.",
    "E-E": "Your two answers add up to E and you picked E again. Most people pick F when they see them together, since F pays more in both states.",
    "F-F": "Your two answers add up to F and you picked F again. That pair is what most people reject question by question.",
    "F-E": "Your two answers add up to F, but you just picked E. F pays more in both states, so the direct pick contradicts the pair most people reject.",
    "neither-F": "Your two answers built neither bundle. You picked F directly, the bundle everybody prefers.",
    "neither-E": "Your two answers built neither bundle. You picked E directly, the bundle everybody rejects for F.",
}

function showdownVerdict(first: FramePick, second: FramePick, broad: BroadPick): string {
    return SHOWDOWN_VERDICTS[`${builtKind(combineBundle(first, second))}-${broad}`]
}

export function LabNarrowFramingDemo() {
    const [first, setFirst] = createSignal<FramePick | null>(null)
    const [second, setSecond] = createSignal<FramePick | null>(null)
    const [broad, setBroad] = createSignal<BroadPick | null>(null)
    const narrowDone = () => first() !== null && second() !== null
    const done = () => narrowDone() && broad() !== null
    let firstQuestion: HTMLDivElement | undefined
    let secondQuestion: HTMLDivElement | undefined
    let broadQuestion: HTMLDivElement | undefined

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

    createEffect(
        () => second(),
        (current, previous) => {
            if (previous === undefined) {
                return
            }
            if (current !== null && broadQuestion !== undefined) {
                broadQuestion.querySelector("button")?.focus()
            }
        },
    )

    const restart = () => {
        setFirst(null)
        setSecond(null)
        setBroad(null)
    }

    const yours = (): FrameBundle | null => {
        const firstPick = first()
        const secondPick = second()
        if (firstPick === null || secondPick === null) {
            return null
        }

        return combineBundle(firstPick, secondPick)
    }

    const verdict = () => {
        const firstPick = first()
        const secondPick = second()
        const broadPick = broad()
        if (firstPick === null || secondPick === null || broadPick === null) {
            return ""
        }

        return showdownVerdict(firstPick, secondPick, broadPick)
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
                        <Radio value="sure" class={betOption()}>
                            Take €2,400 sure
                        </Radio>
                        <Radio value="gamble" class={betOption()}>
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
                            <Radio value="sure" class={betOption()}>
                                Lose €7,500 sure
                            </Radio>
                            <Radio value="gamble" class={betOption()}>
                                Risk the 75% loss
                            </Radio>
                        </RadioGroup>
                    </div>
                </Show>
                <Show when={narrowDone()}>
                    <div ref={broadQuestion}>
                        <p
                            id="lab-framing-broad-question"
                            class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                        >
                            Now choose directly between the combined bundles. This is the same choice, framed broadly.
                        </p>
                        <RadioGroup
                            value={broad()}
                            onValueChange={(value) => {
                                if (value === "E" || value === "F") {
                                    setBroad(value)
                                }
                            }}
                            aria-labelledby="lab-framing-broad-question"
                            class="mt-3 grid gap-2"
                        >
                            <Radio value="E" class={betOption()}>
                                {`Bundle E: ${bundleLine(NARROW_BUNDLE)}`}
                            </Radio>
                            <Radio value="F" class={betOption()}>
                                {`Bundle F: ${bundleLine(BROAD_BUNDLE)}`}
                            </Radio>
                        </RadioGroup>
                    </div>
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3 border-t border-kk-line pt-4">
                        <div id="lab-reveal" class="flex scroll-mt-24 flex-col gap-3 border-t border-kk-line pt-4">
                            <PanelLabel>what your answers built</PanelLabel>
                            <dl class="flex flex-col gap-1 font-sans text-sm/relaxed">
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Yours</dt>
                                    <dd class="text-stone-900 tabular-nums dark:text-stone-100">
                                        {bundleLine(yours() ?? NARROW_BUNDLE)}
                                    </dd>
                                </div>
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Bundle E</dt>
                                    <dd class="text-stone-900 tabular-nums dark:text-stone-100">
                                        {bundleLine(NARROW_BUNDLE)}
                                    </dd>
                                </div>
                                <div class="flex flex-wrap gap-x-2">
                                    <dt class="text-stone-600 dark:text-stone-400">Bundle F</dt>
                                    <dd class="text-stone-900 tabular-nums dark:text-stone-100">
                                        {bundleLine(BROAD_BUNDLE)}
                                    </dd>
                                </div>
                            </dl>
                            <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                {`Bundle F pays ${formatEuro(NARROW_GAP.win)} more with 25% chance and ${formatEuro(NARROW_GAP.lose)} more with 75% chance. Everybody prefers F over E.`}
                            </p>
                            <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                                {verdict()}
                            </p>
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
