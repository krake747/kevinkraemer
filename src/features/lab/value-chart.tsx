import { PROSPECT_MEDIANS, prospectValue } from "@core/lab/prospect"
import { createLabValueModel, type LabValueModel, type LabValueParams } from "@features/lab/value-model"
import { LineChart } from "@pattern/line-chart"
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

export function LabValueChartCanvas(
    props: ParentProps<{ showTextbook?: boolean; xName: string; yName: string; height?: number; class?: string }>,
) {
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
        <LineChart
            aria-label="Value of gains and losses"
            series={series()}
            xDomain={[-200, 200]}
            yDomain={yDomain()}
            xName={props.xName}
            yName={props.yName}
            height={props.height}
            class={props.class}
        >
            {props.children}
        </LineChart>
    )
}

export function LabValueChartReadout(props: { format: (amount: number) => string }) {
    const model = useLabValueChart()

    return (
        <Show when={model.lossEquivalent()} fallback={<p class="font-semibold">That combination cannot be valued.</p>}>
            {(equivalent) => (
                <p
                    aria-live="polite"
                    class="font-semibold"
                >{`Losing ${props.format(100)} hurts as much as winning ${props.format(equivalent())}.`}</p>
            )}
        </Show>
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
        <table class="w-full text-left text-sm">
            <caption class="sr-only">Value of selected outcomes at your settings and at the 1992 medians</caption>
            <thead>
                <tr>
                    <th scope="col">Outcome</th>
                    <th scope="col">Your value</th>
                    <th scope="col">1992 value</th>
                </tr>
            </thead>
            <tbody>
                <For each={rows()}>
                    {(row) => (
                        <tr>
                            <th scope="row">{props.format(row.x)}</th>
                            <td>{row.yours}</td>
                            <td>{row.textbook}</td>
                        </tr>
                    )}
                </For>
            </tbody>
        </table>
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
