import { PROSPECT_MEDIANS, prospectValue } from "@core/lab/prospect"
import { createLabValueModel, type LabValueModel, type LabValueParams } from "@features/lab/value-model"
import { LineChart } from "@pattern/line-chart"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Button } from "@ui/button"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { For, Show, createContext, createMemo, useContext, type ParentProps } from "solid-js"

const LabValueChartContext = createContext<LabValueModel>(undefined, { name: "LabValueChart" })

function useLabValueChart(): LabValueModel {
    const model = useContext(LabValueChartContext)
    if (model === undefined) {
        throw new Error("LabValueChart parts must render inside LabValueChartRoot")
    }

    return model
}

const readoutFormat: Intl.NumberFormatOptions = {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
}

export function LabValueChartRoot(props: ParentProps<{ initial?: LabValueParams }>) {
    const model = createLabValueModel(props.initial ?? PROSPECT_MEDIANS)

    return <LabValueChartContext value={model}>{props.children}</LabValueChartContext>
}

export function LabValueChartControls(props: ParentProps) {
    return <div class="grid gap-4 sm:grid-cols-3">{props.children}</div>
}

type LabValueChartParamProps = ParentProps<{
    param: keyof LabValueParams
    min: number
    max: number
    step: number
    value?: number
    onInput?: (next: number) => void
}>

export function LabValueChartParam(props: LabValueChartParamProps) {
    const model = useLabValueChart()
    const current = () => {
        if (props.value !== undefined) {
            return props.value
        }
        if (props.param === "alpha") {
            return model.alpha()
        }
        if (props.param === "beta") {
            return model.beta()
        }

        return model.lambda()
    }
    const handleInput = (next: number) => {
        if (props.onInput !== undefined) {
            props.onInput(next)

            return
        }
        model.setParam(props.param, next)
    }

    return (
        <Field>
            <Slider
                value={current()}
                min={props.min}
                max={props.max}
                step={props.step}
                format={readoutFormat}
                onValueChange={(next) => {
                    if (typeof next === "number") {
                        handleInput(next)
                    }
                }}
            >
                <div class="flex items-baseline justify-between gap-2">
                    <FieldLabel>{props.children}</FieldLabel>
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

export function LabValueChartCanvas(props: ParentProps<{ showTextbook?: boolean; xName: string; yName: string }>) {
    const model = useLabValueChart()
    const showTextbook = () => props.showTextbook ?? true
    const series = createMemo(() => {
        if (showTextbook()) {
            return model.series()
        }

        return model.series().filter((entry) => entry.id !== "textbook")
    })
    const yDomain = createMemo((): readonly [number, number] => {
        const ys = series().flatMap((entry) => entry.points.map((point) => point.y))
        const low = Math.min(0, ...ys)
        const high = Math.max(0, ...ys)
        const padding = (high - low) * 0.08

        return [Math.floor((low - padding) / 20) * 20, Math.ceil((high + padding) / 20) * 20]
    })

    return (
        <StackRow size="relaxed" class="bg-kk-stage">
            <PanelLabel>
                <span class="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <span class="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            class="inline-block h-0 w-6 border-t-2 border-emerald-700 dark:border-emerald-400"
                        />
                        your curve
                    </span>
                    <Show when={showTextbook()}>
                        <span class="flex items-center gap-2">
                            <span
                                aria-hidden="true"
                                class="inline-block h-0 w-6 border-t-2 border-dashed border-stone-400 dark:border-stone-500"
                            />
                            1992 estimate
                        </span>
                    </Show>
                </span>
            </PanelLabel>
            <LineChart
                aria-label="Value of gains and losses, your curve against the 1992 estimate"
                series={series()}
                xDomain={[-200, 200]}
                yDomain={yDomain()}
                xName={props.xName}
                yName={props.yName}
            >
                {props.children}
            </LineChart>
        </StackRow>
    )
}

export function LabValueChartReadout(props: { format: (amount: number) => string }) {
    const model = useLabValueChart()

    return (
        <StackRow>
            <PanelLabel>loss translated</PanelLabel>
            <Show
                when={model.lossEquivalent()}
                fallback={
                    <p class="font-mono text-sm text-stone-700 dark:text-stone-300">
                        That combination cannot be valued.
                    </p>
                }
            >
                {(equivalent) => (
                    <>
                        <p
                            aria-live="polite"
                            class="font-mono text-3xl tracking-tight text-stone-900 tabular-nums dark:text-stone-100"
                        >
                            {props.format(equivalent())}
                        </p>
                        <p class="mt-2 font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                            {`Losing ${props.format(100)} hurts as much as winning ${props.format(equivalent())} at your settings.`}
                        </p>
                    </>
                )}
            </Show>
        </StackRow>
    )
}

export function LabValueChartTable(props: { format: (amount: number) => string; points: Array<number> }) {
    const model = useLabValueChart()
    const rows = createMemo(() => {
        const current = model.params()

        return props.points.map((x) => {
            const yours = prospectValue(x, current.alpha, current.beta, current.lambda)
            const textbook = prospectValue(x, PROSPECT_MEDIANS.alpha, PROSPECT_MEDIANS.beta, PROSPECT_MEDIANS.lambda)

            return {
                x,
                yours: yours.ok ? yours.value.toFixed(1) : "n/a",
                textbook: textbook.ok ? textbook.value.toFixed(1) : "n/a",
            }
        })
    })

    return (
        <StackRow>
            <PanelLabel>selected outcomes</PanelLabel>
            <table class="w-full text-left font-mono text-sm tabular-nums">
                <caption class="sr-only">Value of selected outcomes at your settings and at the 1992 medians</caption>
                <thead>
                    <tr class="text-xs text-stone-600 dark:text-stone-400">
                        <th scope="col" class="pb-2 font-normal">
                            Outcome
                        </th>
                        <th scope="col" class="pb-2 font-normal">
                            Your value
                        </th>
                        <th scope="col" class="pb-2 font-normal">
                            1992 value
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <For each={rows()}>
                        {(row) => (
                            <tr class="border-t border-kk-line text-stone-700 dark:text-stone-300">
                                <th scope="row" class="py-2 font-normal text-stone-900 dark:text-stone-100">
                                    {props.format(row.x)}
                                </th>
                                <td class="py-2">{row.yours}</td>
                                <td class="py-2">{row.textbook}</td>
                            </tr>
                        )}
                    </For>
                </tbody>
            </table>
        </StackRow>
    )
}

export function LabValueChartLive(props: { format: (amount: number) => string }) {
    const model = useLabValueChart()

    return (
        <StackRow>
            <PanelLabel>loss translated</PanelLabel>
            <Show
                when={model.lossEquivalent()}
                fallback={<p class="font-mono text-sm text-stone-700 dark:text-stone-300">No value yet.</p>}
            >
                {(equivalent) => (
                    <>
                        <p class="font-mono text-xl tracking-tight text-stone-900 tabular-nums dark:text-stone-100">
                            {props.format(equivalent())}
                        </p>
                        <p class="mt-1 font-sans text-xs/relaxed text-stone-600 dark:text-stone-400">
                            {`matches a ${props.format(100)} loss`}
                        </p>
                    </>
                )}
            </Show>
        </StackRow>
    )
}

export function LabValueChartReset(props: ParentProps) {
    const model = useLabValueChart()

    return (
        <p>
            <Button
                variant="secondary"
                onClick={() => {
                    model.reset()
                }}
            >
                {props.children}
            </Button>
        </p>
    )
}
