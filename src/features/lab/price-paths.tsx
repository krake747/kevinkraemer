import {
    PRICE_PATH_CLOSE_PERIOD_1,
    PRICE_PATH_CLOSE_PERIOD_2,
    PRICE_PATH_KINK_DOWN,
    PRICE_PATH_KINK_PERIOD_2,
    PRICE_PATH_KINK_UP,
    PRICE_PATH_LEGS,
    PRICE_PATH_START,
    appendLegs,
    downsampleValues,
    generateLeg,
    summarizePricePath,
    type PricePathSummary,
} from "@core/lab/price-path"
import { PROSPECT_MEDIANS, prospectValue } from "@core/lab/prospect"
import { betOption } from "@features/lab/demo"
import { LineChart, type LineChartSeries } from "@pattern/line-chart"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Radio, RadioGroup } from "@ui-sdk/solid/radio"
import { Anchor } from "@ui/anchor"
import { Button } from "@ui/button"
import { Show, createEffect, createMemo, createSignal } from "solid-js"

type RidePick = "udp" | "dup"
type FramePick = "narrow" | "broad"

const CHART_POINTS = 180
const Y_DOMAIN: readonly [number, number] = [39, 82.5]

const UDP_PERIOD_1 = appendLegs(generateLeg(PRICE_PATH_LEGS.udpClimb), generateLeg(PRICE_PATH_LEGS.udpFall))
const DUP_PERIOD_1 = appendLegs(generateLeg(PRICE_PATH_LEGS.dupDip), generateLeg(PRICE_PATH_LEGS.dupClimb))
const PERIOD_2 = appendLegs(generateLeg(PRICE_PATH_LEGS.period2Dip), generateLeg(PRICE_PATH_LEGS.period2Climb))
const UDP_FULL = appendLegs(UDP_PERIOD_1, PERIOD_2)
const DUP_FULL = appendLegs(DUP_PERIOD_1, PERIOD_2)

const udpChart = downsampleValues(UDP_PERIOD_1, CHART_POINTS).map((y, index) => ({ x: index, y }))
const dupChart = downsampleValues(DUP_PERIOD_1, CHART_POINTS).map((y, index) => ({ x: index, y }))
const udpFullChart = downsampleValues(UDP_FULL, CHART_POINTS).map((y, index) => ({ x: index, y }))
const dupFullChart = downsampleValues(DUP_FULL, CHART_POINTS).map((y, index) => ({ x: index, y }))

const udpSummary: PricePathSummary | undefined = summarizePricePath(UDP_PERIOD_1)
const dupSummary: PricePathSummary | undefined = summarizePricePath(DUP_PERIOD_1)

const UDP_KINK_RETURN = PRICE_PATH_KINK_UP / PRICE_PATH_START - 1
const DUP_KINK_RETURN = PRICE_PATH_KINK_DOWN / PRICE_PATH_START - 1
const CLOSE_RETURN_1 = PRICE_PATH_CLOSE_PERIOD_1 / PRICE_PATH_START - 1
const CLOSE_RETURN_TOTAL = PRICE_PATH_CLOSE_PERIOD_2 / PRICE_PATH_START - 1

function formatReturn(ratio: number): string {
    if (ratio >= 0) {
        return `+${(ratio * 100).toFixed(1)}%`
    }

    return `\u2212${(Math.abs(ratio) * 100).toFixed(1)}%`
}

function feltValue(amount: number): number | undefined {
    const result = prospectValue(amount, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)
    if (!result.ok) {
        return undefined
    }

    return result.value
}

const udpFinalFelt = feltValue(PRICE_PATH_CLOSE_PERIOD_1 - PRICE_PATH_KINK_UP) ?? 0
const dupFinalFelt = feltValue(PRICE_PATH_CLOSE_PERIOD_1 - PRICE_PATH_KINK_DOWN) ?? 0

function formatFelt(value: number): string {
    return value.toFixed(1)
}

function formatMU(amount: number): string {
    return `${Math.round(amount * 100) / 100}`
}

function rideVerdict(pick: RidePick): string {
    if (pick === "udp") {
        const below = udpSummary?.belowStart ?? 0
        return `You rode the climb first: up to ${PRICE_PATH_KINK_UP} (${formatReturn(UDP_KINK_RETURN)}), then back to ${PRICE_PATH_CLOSE_PERIOD_1} (${formatReturn(CLOSE_RETURN_1)}). It spends ${below} of ${UDP_PERIOD_1.length} points below the ${PRICE_PATH_START} start.`
    }
    const below = dupSummary?.belowStart ?? 0

    return `You rode the dip first: down to ${PRICE_PATH_KINK_DOWN} (${formatReturn(DUP_KINK_RETURN)}), then back to ${PRICE_PATH_CLOSE_PERIOD_1} (${formatReturn(CLOSE_RETURN_1)}). It spends ${below} of ${UDP_PERIOD_1.length} points below the ${PRICE_PATH_START} start.`
}

function frameVerdict(pick: RidePick, frame: FramePick): string {
    if (frame === "broad") {
        return `In a broad frame this year is one leg of a ${formatReturn(CLOSE_RETURN_TOTAL)} total, from ${PRICE_PATH_START} to ${PRICE_PATH_CLOSE_PERIOD_2}. The interim dip washes out.`
    }
    if (pick === "udp") {
        return `In a narrow frame the kink becomes the reference: your ride ends ${formatMU(PRICE_PATH_KINK_UP - PRICE_PATH_CLOSE_PERIOD_1)} below it, felt value ${formatFelt(udpFinalFelt)}. The dip-first ride ends ${formatMU(PRICE_PATH_CLOSE_PERIOD_1 - PRICE_PATH_KINK_DOWN)} above its kink, felt value ${formatFelt(dupFinalFelt)}. Loss aversion near ${PROSPECT_MEDIANS.lambda} stretches that gap, so the same ${formatReturn(CLOSE_RETURN_1)} close feels different.`
    }

    return `In a narrow frame the kink becomes the reference: your ride ends ${formatMU(PRICE_PATH_CLOSE_PERIOD_1 - PRICE_PATH_KINK_DOWN)} above it, felt value ${formatFelt(dupFinalFelt)}. The climb-first ride ends ${formatMU(PRICE_PATH_KINK_UP - PRICE_PATH_CLOSE_PERIOD_1)} below its kink, felt value ${formatFelt(udpFinalFelt)}. Loss aversion near ${PROSPECT_MEDIANS.lambda} stretches that gap, so the same ${formatReturn(CLOSE_RETURN_1)} close feels different.`
}

export function LabPricePathsDemo() {
    const [treatment, setTreatment] = createSignal<RidePick | null>(null)
    const [frame, setFrame] = createSignal<FramePick | null>(null)
    const done = () => treatment() !== null && frame() !== null
    let firstQuestion: HTMLDivElement | undefined
    let secondQuestion: HTMLDivElement | undefined

    createEffect(
        () => treatment(),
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
        setTreatment(null)
        setFrame(null)
    }

    const series = createMemo((): Array<LineChartSeries> => {
        const pick = treatment()
        const broad = frame() === "broad"
        const climb = broad ? udpFullChart : udpChart
        const dip = broad ? dupFullChart : dupChart

        return [
            { id: "climb-first", tone: pick === "dup" ? "ghost" : "signal", points: climb, width: 2.5 },
            { id: "dip-first", tone: pick === "dup" ? "signal" : "ghost", points: dip, width: 2.5 },
        ]
    })

    const chartLabel = () => {
        if (frame() === "broad") {
            return `Two price paths across both years, from ${PRICE_PATH_START} to ${PRICE_PATH_CLOSE_PERIOD_2}. The first year kinks at ${PRICE_PATH_KINK_UP} on the climb-first ride and ${PRICE_PATH_KINK_DOWN} on the dip-first ride. Both share the second year, which kinks at ${PRICE_PATH_KINK_PERIOD_2}.`
        }

        return `Two price paths from ${PRICE_PATH_START} to ${PRICE_PATH_CLOSE_PERIOD_1}. The climb-first ride kinks at ${PRICE_PATH_KINK_UP}, the dip-first ride kinks at ${PRICE_PATH_KINK_DOWN}.`
    }

    const verdict = () => {
        const ride = treatment()
        const framing = frame()
        if (ride === null || framing === null) {
            return ""
        }

        const study =
            " In the 2018 Innsbruck study behind these rides, 101 students scored the dip-first year 1.55 and the climb-first year 0.40 on a minus 4 to plus 4 scale, while their 12-month price estimates barely differed at 71.29 against 71.02."

        return `${rideVerdict(ride)} ${frameVerdict(ride, framing)}${study}`
    }

    return (
        <StackRow>
            <div class="flex flex-col gap-4">
                <div ref={firstQuestion}>
                    <p
                        id="lab-price-paths-ride-question"
                        class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                    >
                        Two rides end at the same price. One climbs early then fades, the other dips early then
                        recovers. Which would you rather have held?
                    </p>
                    <RadioGroup
                        value={treatment()}
                        onValueChange={(value) => {
                            if (value === "udp" || value === "dup") {
                                setTreatment(value)
                            }
                        }}
                        aria-labelledby="lab-price-paths-ride-question"
                        class="mt-3 flex flex-wrap gap-2"
                    >
                        <Radio value="udp" class={betOption()}>
                            Ride the climb first
                        </Radio>
                        <Radio value="dup" class={betOption()}>
                            Ride the dip first
                        </Radio>
                    </RadioGroup>
                </div>
                <Show when={treatment() !== null}>
                    <div class="flex flex-col gap-4 border-t border-kk-line pt-4">
                        <div>
                            <PanelLabel>
                                <span class="flex flex-wrap items-center gap-x-5 gap-y-1">
                                    <span class="flex items-center gap-2">
                                        <span
                                            aria-hidden="true"
                                            class="inline-block h-0 w-6 border-t-2 border-emerald-700 dark:border-emerald-400"
                                        />
                                        your ride
                                    </span>
                                    <span class="flex items-center gap-2">
                                        <span
                                            aria-hidden="true"
                                            class="inline-block h-0 w-6 border-t-2 border-dashed border-stone-400 dark:border-stone-500"
                                        />
                                        the other ride
                                    </span>
                                </span>
                            </PanelLabel>
                            <LineChart
                                aria-label={chartLabel()}
                                series={series()}
                                xDomain={[0, CHART_POINTS - 1]}
                                yDomain={Y_DOMAIN}
                                xName="time"
                                yName="price"
                            />
                            <Show when={frame() === "broad"}>
                                <p class="mt-2 font-sans text-xs text-stone-600 dark:text-stone-400">
                                    Showing both years. The second year is shared: it kinks at{" "}
                                    {PRICE_PATH_KINK_PERIOD_2} and closes at {PRICE_PATH_CLOSE_PERIOD_2}.
                                </p>
                            </Show>
                        </div>
                        <div ref={secondQuestion}>
                            <p
                                id="lab-price-paths-frame-question"
                                class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400"
                            >
                                Both rides close at {PRICE_PATH_CLOSE_PERIOD_1} ({formatReturn(CLOSE_RETURN_1)}). Now
                                pick the frame you judge them in.
                            </p>
                            <RadioGroup
                                value={frame()}
                                onValueChange={(value) => {
                                    if (value === "narrow" || value === "broad") {
                                        setFrame(value)
                                    }
                                }}
                                aria-labelledby="lab-price-paths-frame-question"
                                class="mt-3 flex flex-wrap gap-2"
                            >
                                <Radio value="narrow" class={betOption()}>
                                    Judge this year alone
                                </Radio>
                                <Radio value="broad" class={betOption()}>
                                    Judge both years together
                                </Radio>
                            </RadioGroup>
                        </div>
                    </div>
                </Show>
                <Show when={done()}>
                    <div class="flex flex-col gap-3 border-t border-kk-line pt-4">
                        <p aria-live="polite" class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            {verdict()}
                        </p>
                        <p class="font-sans text-sm/relaxed text-stone-700 dark:text-stone-300">
                            The curve behind the felt values lives in{" "}
                            <Anchor href="/labs/prospect-theory#lab-curve">prospect theory</Anchor>, and the frame
                            argument lives in <Anchor href="/labs/narrow-framing">narrow framing</Anchor>.
                        </p>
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
