import { PROSPECT_MEDIANS } from "@core/lab/prospect"
import { formatEuro, renderMath } from "@features/lab/format"
import { createLabValueModel, type LabValueModel, type LabValueParams } from "@features/lab/value-model"
import { LineChart, type LineChartGuides } from "@pattern/line-chart"
import { PanelLabel } from "@pattern/panel"
import { StackRow } from "@pattern/stack"
import { Button } from "@ui/button"
import { Field, FieldLabel } from "@ui/field"
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue } from "@ui/slider"
import { Show, createContext, createMemo, useContext, type ParentProps } from "solid-js"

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

const LOSS_AMOUNT = 100
const LOSS_X = -100
const X_DOMAIN: readonly [number, number] = [-400, 400]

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
}>

export function LabValueChartParam(props: LabValueChartParamProps) {
    const model = useLabValueChart()
    const current = () => {
        if (props.param === "alpha") {
            return model.alpha()
        }
        if (props.param === "beta") {
            return model.beta()
        }

        return model.lambda()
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
                        model.setParam(props.param, next)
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
    const guides = createMemo((): LineChartGuides | undefined => {
        const gain = model.lossEquivalent()
        if (gain === undefined) {
            return undefined
        }
        const level = model.lossLevel()
        if (level === undefined) {
            return undefined
        }
        if (!Number.isFinite(level) || !Number.isFinite(gain)) {
            return undefined
        }
        if (level <= 0) {
            return undefined
        }
        const edge = X_DOMAIN[1] ?? 400
        if (gain > edge) {
            return {
                lossX: LOSS_X,
                gainX: gain,
                level,
                lossLabel: `−${formatEuro(LOSS_AMOUNT)}`,
                gainLabel: `→ +${formatEuro(gain)}`,
            }
        }

        return {
            lossX: LOSS_X,
            gainX: gain,
            level,
            lossLabel: `−${formatEuro(LOSS_AMOUNT)}`,
            gainLabel: `+${formatEuro(gain)}`,
        }
    })
    const yDomain = createMemo((): readonly [number, number] => {
        const ys = series().flatMap((entry) => entry.points.map((point) => point.y))
        const level = guides()?.level
        if (level !== undefined) {
            ys.push(level)
        }
        const low = Math.min(0, ...ys)
        const high = Math.max(0, ...ys)
        const padding = (high - low) * 0.08

        return [Math.floor((low - padding) / 20) * 20, Math.ceil((high + padding) / 20) * 20]
    })
    const accessibleName = createMemo(() => {
        const base = "Value of gains and losses, your curve against the 1992 estimate"
        const gain = model.lossEquivalent()
        if (gain === undefined) {
            return base
        }

        return `${base}. A loss of €100 matches a gain of ${formatEuro(gain)}.`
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
                aria-label={accessibleName()}
                series={series()}
                xDomain={X_DOMAIN}
                yDomain={yDomain()}
                xName={props.xName}
                yName={props.yName}
                guides={guides()}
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
            <PanelLabel>matching gain</PanelLabel>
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

export function LabValueChartFormula() {
    const model = useLabValueChart()
    const alpha = () => model.alpha().toFixed(2)
    const beta = () => model.beta().toFixed(2)
    const lambda = () => model.lambda().toFixed(2)
    const gains = () => renderMath(`v(x) = x^{${alpha()}}`)
    const losses = () => renderMath(`v(x) = -${lambda()}(-x)^{${beta()}}`)
    const plain = () => `v(x) = x^${alpha()} for x >= 0; v(x) = -${lambda()}(-x)^${beta()} for x < 0`

    return (
        <StackRow>
            <PanelLabel>formula</PanelLabel>
            <div class="flex flex-col gap-3 text-stone-900 dark:text-stone-100">
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span innerHTML={gains()} />
                    <span class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">for x ≥ 0</span>
                </div>
                <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span innerHTML={losses()} />
                    <span class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">for x &lt; 0</span>
                </div>
                <p class="font-mono text-xs text-stone-600 dark:text-stone-400">{plain()}</p>
            </div>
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
