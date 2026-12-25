import { createMediaQuery } from "@solid-primitives/media"
import type { ComponentProps } from "@solidjs/web"
import { clamp } from "@ui-sdk/core/number"
import { cva, cx, type VariantProps } from "@ui/cva.config"
import { For, Show, createMemo, createSignal, omit } from "solid-js"

type LineChartPoint = {
    x: number
    y: number
}

export type LineChartSeries = {
    id: string
    points: Array<LineChartPoint>
    tone?: NonNullable<VariantProps<typeof seriesStroke>["tone"]>
    stroke?: string
    dash?: string
    width?: number
    area?: boolean
}

export type LineChartGuides = {
    lossX: number
    gainX: number
    level: number
    lossLabel: string
    gainLabel: string
}

type LineChartProps = ComponentProps<"div"> & {
    series: Array<LineChartSeries>
    xDomain: readonly [number, number]
    yDomain: readonly [number, number]
    xName: string
    yName: string
    guides?: LineChartGuides
}

type ChartFrame = {
    height: number
    padLeft: number
    padRight: number
    padTop: number
    padBottom: number
}

type GuideGeometry = {
    lossX: number
    lossBottom: number
    gainX: number
    levelY: number
    zeroY: number
    lossLabel: string
    gainLabel: string
    lossLabelX: number
    gainLabelX: number
    lossLabelY: number
    gainLabelY: number
}

const VIEW_WIDTH = 600
const AXIS_VALUE_X = 20
const VIEW_HEIGHT_WIDE = 396
const VIEW_HEIGHT_NARROW = 560
const WIDE_QUERY = "(min-width: 640px)"

const GUIDE_DASH = {
    vertical: "6 3",
    horizontal: "1 4",
} as const

const seriesStroke = cva({
    base: "",
    variants: {
        tone: {
            signal: "stroke-emerald-700 dark:stroke-emerald-400",
            ghost: "stroke-stone-400 dark:stroke-stone-500",
        },
    },
    defaultVariants: {
        tone: "signal",
    },
})

const seriesDot = cva({
    base: "",
    variants: {
        tone: {
            signal: "fill-emerald-700 dark:fill-emerald-400",
            ghost: "fill-stone-400 dark:fill-stone-500",
        },
    },
    defaultVariants: {
        tone: "signal",
    },
})

const chartLabel = cva({
    base: "fill-stone-500 font-mono tabular-nums dark:fill-stone-300",
    variants: {
        size: {
            wide: "text-[10px]",
            narrow: "text-[23px]",
        },
    },
    defaultVariants: {
        size: "wide",
    },
})

const tickAnchor = cva({
    base: "",
    variants: {
        position: {
            first: "[text-anchor:start]",
            middle: "[text-anchor:middle]",
            last: "[text-anchor:end]",
        },
    },
    defaultVariants: {
        position: "middle",
    },
})

function tickPosition(index: number, count: number): "first" | "middle" | "last" {
    if (count <= 1) {
        return "middle"
    }
    if (index === 0) {
        return "first"
    }
    if (index === count - 1) {
        return "last"
    }

    return "middle"
}

function isYTickLabelVisible(tickY: number, plotBottom: number, wide: boolean): boolean {
    if (wide) {
        return plotBottom - tickY >= 16
    }

    return plotBottom - tickY >= 32
}

function yTickLabelVisible(
    tick: number,
    yDomain: readonly [number, number],
    current: ChartFrame,
    wide: boolean,
): boolean {
    return isYTickLabelVisible(scaleY(tick, yDomain, current), current.height - current.padBottom, wide)
}

const probeCard = cva({
    base: "pointer-events-none absolute top-2 max-w-55 -translate-x-1/2 border border-kk-line bg-kk-panel px-3 py-2 font-mono text-[11px] tabular-nums transition-opacity duration-150 ease-out-quart",
    variants: {
        visible: {
            true: "opacity-100",
            false: "opacity-0",
        },
    },
    defaultVariants: {
        visible: false,
    },
})

function scaleX(value: number, domain: readonly [number, number], frame: ChartFrame): number {
    const [low, high] = domain
    if (high === low) {
        return frame.padLeft
    }

    return frame.padLeft + ((value - low) / (high - low)) * (VIEW_WIDTH - frame.padLeft - frame.padRight)
}

function scaleY(value: number, domain: readonly [number, number], frame: ChartFrame): number {
    const [low, high] = domain
    if (high === low) {
        return frame.height - frame.padBottom
    }

    return (
        frame.height -
        frame.padBottom -
        ((value - low) / (high - low)) * (frame.height - frame.padTop - frame.padBottom)
    )
}

function inDomain(value: number, domain: readonly [number, number]): boolean {
    return value >= domain[0] && value <= domain[1]
}

function invertX(pixel: number, domain: readonly [number, number], frame: ChartFrame): number {
    const [low, high] = domain

    return low + ((pixel - frame.padLeft) / (VIEW_WIDTH - frame.padLeft - frame.padRight)) * (high - low)
}

function niceTicks(low: number, high: number, count: number): { ticks: Array<number>; step: number } {
    if (!(high > low)) {
        return { ticks: [low], step: 1 }
    }
    const raw = (high - low) / count
    const magnitude = 10 ** Math.floor(Math.log10(raw))
    const normalized = raw / magnitude
    const step = (normalized >= 5 ? 5 : normalized >= 2 ? 2 : 1) * magnitude
    const ticks: Array<number> = []
    for (let value = Math.ceil(low / step) * step; value <= high + step / 2; value += step) {
        ticks.push(Number(value.toFixed(10)))
    }

    return { ticks, step }
}

function formatTick(value: number, step: number): string {
    return step >= 1 ? value.toFixed(0) : value.toFixed(1)
}

type PlotPoint = {
    x: number
    y: number
}

function toPlotPoints(
    points: Array<LineChartPoint>,
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
    frame: ChartFrame,
): Array<PlotPoint> {
    return points.map((point) => ({ x: scaleX(point.x, xDomain, frame), y: scaleY(point.y, yDomain, frame) }))
}

function segmentCommand(previous: PlotPoint, current: PlotPoint, next: PlotPoint, following: PlotPoint): string {
    const controlOneX = current.x + (next.x - previous.x) / 6
    const controlOneY = current.y + (next.y - previous.y) / 6
    const controlTwoX = next.x - (following.x - current.x) / 6
    const controlTwoY = next.y - (following.y - current.y) / 6

    return `C${controlOneX.toFixed(1)},${controlOneY.toFixed(1)} ${controlTwoX.toFixed(1)},${controlTwoY.toFixed(1)} ${next.x.toFixed(1)},${next.y.toFixed(1)}`
}

function smoothPath(
    points: Array<LineChartPoint>,
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
    frame: ChartFrame,
): string {
    const plotted = toPlotPoints(points, xDomain, yDomain, frame)
    const head = plotted.at(0)
    if (head === undefined) {
        return ""
    }
    const body = plotted.slice(1).flatMap((next, index) => {
        const current = plotted[index]
        if (current === undefined) {
            return []
        }
        const previous = plotted[index - 1] ?? current
        const following = plotted[index + 2] ?? next

        return [segmentCommand(previous, current, next, following)]
    })

    return `M${head.x.toFixed(1)},${head.y.toFixed(1)}${body.join("")}`
}

function areaPath(
    points: Array<LineChartPoint>,
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
    frame: ChartFrame,
): string {
    const line = smoothPath(points, xDomain, yDomain, frame)
    if (line === "" || points.length === 0) {
        return ""
    }
    const first = points[0]
    const last = points[points.length - 1]
    if (first === undefined || last === undefined) {
        return ""
    }
    const baseline = scaleY(0, yDomain, frame)

    return `${line}L${scaleX(last.x, xDomain, frame).toFixed(1)},${baseline.toFixed(1)}L${scaleX(first.x, xDomain, frame).toFixed(1)},${baseline.toFixed(1)}Z`
}

function guideHalfWidth(label: string, fontSize: number): number {
    return (label.length * fontSize * 0.6) / 2 + 4
}

type GuideAnchor = {
    value: number
    min: number
    max: number
}

function guideAnchor(raw: number, half: number, plotLeft: number, plotRight: number): GuideAnchor {
    const min = clamp(plotLeft + half, half, plotRight - half)
    const max = clamp(plotRight - half, min, VIEW_WIDTH - half)

    return { value: clamp(raw, min, max), min, max }
}

function resolveGuidePair(loss: GuideAnchor, gain: GuideAnchor, separation: number): { lossX: number; gainX: number } {
    if (gain.value - loss.value >= separation) {
        return { lossX: loss.value, gainX: gain.value }
    }
    const pushed = loss.value + separation
    if (pushed <= gain.max) {
        return { lossX: loss.value, gainX: pushed }
    }
    const gainX = gain.max
    const lossX = Math.max(loss.min, gainX - separation)

    return { lossX, gainX }
}

function buildGuideGeometry(
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
    guides: LineChartGuides,
    current: ChartFrame,
    wide: boolean,
): GuideGeometry {
    const domainHigh = xDomain[1] ?? guides.gainX
    const shownGainX = Math.min(guides.gainX, domainHigh)
    const plotLeft = current.padLeft
    const plotRight = VIEW_WIDTH - current.padRight
    const fontSize = wide ? 10 : 23
    const halfLoss = guideHalfWidth(guides.lossLabel, fontSize)
    const halfGain = guideHalfWidth(guides.gainLabel, fontSize)
    const loss = guideAnchor(scaleX(guides.lossX, xDomain, current), halfLoss, plotLeft, plotRight)
    const gain = guideAnchor(scaleX(shownGainX, xDomain, current), halfGain, plotLeft, plotRight)
    const resolved = resolveGuidePair(loss, gain, halfLoss + halfGain + 8)
    const plotTop = current.padTop
    const plotBottom = current.height - current.padBottom
    const lossLabelY = clamp(scaleY(-guides.level, yDomain, current) + 16, plotTop + 10, plotBottom - 6)
    const gainLabelY = clamp(scaleY(guides.level, yDomain, current) - 12, plotTop + 10, plotBottom - 6)

    return {
        lossX: scaleX(guides.lossX, xDomain, current),
        lossBottom: scaleY(-guides.level, yDomain, current),
        gainX: scaleX(shownGainX, xDomain, current),
        levelY: scaleY(guides.level, yDomain, current),
        zeroY: scaleY(0, yDomain, current),
        lossLabel: guides.lossLabel,
        gainLabel: guides.gainLabel,
        lossLabelX: resolved.lossX,
        gainLabelX: resolved.gainX,
        lossLabelY,
        gainLabelY,
    }
}

export function LineChart(props: LineChartProps) {
    const rest = omit(
        props,
        "class",
        "children",
        "series",
        "xDomain",
        "yDomain",
        "xName",
        "yName",
        "aria-label",
        "guides",
    )
    const isWide = createMediaQuery(WIDE_QUERY, true)
    const frame = createMemo((): ChartFrame => {
        if (isWide()) {
            return { height: VIEW_HEIGHT_WIDE, padLeft: 72, padRight: 14, padTop: 70, padBottom: 52 }
        }

        return { height: VIEW_HEIGHT_NARROW, padLeft: 112, padRight: 14, padTop: 68, padBottom: 88 }
    })
    const labelSize = () => {
        if (isWide()) {
            return "wide" as const
        }

        return "narrow" as const
    }
    const tickLift = () => {
        if (isWide()) {
            return 3
        }

        return 7
    }
    const axisNameY = () => {
        if (isWide()) {
            return frame().height - 8
        }

        return frame().height - 14
    }
    const axisNameX = () => (frame().padLeft + (VIEW_WIDTH - frame().padRight)) / 2
    const axisValueY = () => (frame().padTop + (frame().height - frame().padBottom)) / 2
    const xTickY = () => {
        const current = frame()
        if (isWide()) {
            return current.height - current.padBottom + 16
        }

        return current.height - current.padBottom + 30
    }
    const [probe, setProbe] = createSignal<number | null>(null)
    const zeroY = () => scaleY(0, props.yDomain, frame())
    const zeroX = () => scaleX(0, props.xDomain, frame())
    const showsOrigin = () => inDomain(0, props.xDomain) && inDomain(0, props.yDomain)
    const xScale = createMemo(() => niceTicks(props.xDomain[0] ?? 0, props.xDomain[1] ?? 0, 4))
    const yScale = createMemo(() => niceTicks(props.yDomain[0] ?? 0, props.yDomain[1] ?? 0, 4))
    const guideGeometry = createMemo((): GuideGeometry | undefined => {
        const guides = props.guides
        if (guides === undefined) {
            return undefined
        }

        return buildGuideGeometry(props.xDomain, props.yDomain, guides, frame(), isWide())
    })
    const snapped = createMemo(() => {
        const pixel = probe()
        if (pixel === null) {
            return undefined
        }
        const value = invertX(pixel, props.xDomain, frame())

        return props.series.map((entry) => {
            let nearest = entry.points[0]
            for (const point of entry.points) {
                if (nearest === undefined || Math.abs(point.x - value) < Math.abs(nearest.x - value)) {
                    nearest = point
                }
            }
            if (nearest === undefined) {
                return undefined
            }

            return { id: entry.id, tone: entry.tone ?? "signal", x: nearest.x, y: nearest.y }
        })
    })
    const probePercent = () => {
        const pixel = probe()
        if (pixel === null) {
            return 0
        }
        const raw = (pixel / VIEW_WIDTH) * 100

        return clamp(raw, 16, 84)
    }
    const probeValue = () => {
        const pixel = probe()
        if (pixel === null) {
            return 0
        }

        return invertX(pixel, props.xDomain, frame())
    }
    const handleMove = (event: PointerEvent) => {
        const target = event.currentTarget
        if (!(target instanceof HTMLElement)) {
            return
        }
        const rect = target.getBoundingClientRect()
        if (rect.width === 0) {
            return
        }
        const current = frame()
        const pixel = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH
        setProbe(clamp(pixel, current.padLeft, VIEW_WIDTH - current.padRight))
    }

    return (
        <div {...rest} class={cx("relative w-full touch-pan-y select-none", props.class)}>
            <svg
                viewBox={`0 0 ${VIEW_WIDTH} ${frame().height}`}
                class="h-auto w-full cursor-crosshair"
                role="img"
                aria-label={props["aria-label"]}
                onPointerMove={handleMove}
                onPointerLeave={() => setProbe(null)}
            >
                <For each={xScale().ticks}>
                    {(tick, index) => (
                        <g>
                            <line
                                x1={scaleX(tick, props.xDomain, frame())}
                                x2={scaleX(tick, props.xDomain, frame())}
                                y1={frame().padTop}
                                y2={frame().height - frame().padBottom}
                                class="stroke-kk-line"
                                stroke-width="1"
                                stroke-dasharray="2 4"
                                opacity="0.7"
                            />
                            <text
                                x={scaleX(tick, props.xDomain, frame())}
                                y={xTickY()}
                                class={cx(
                                    chartLabel({ size: labelSize() }),
                                    tickAnchor({ position: tickPosition(index(), xScale().ticks.length) }),
                                )}
                            >
                                {formatTick(tick, xScale().step)}
                            </text>
                        </g>
                    )}
                </For>
                <For each={yScale().ticks}>
                    {(tick) => (
                        <g>
                            <line
                                x1={frame().padLeft}
                                x2={VIEW_WIDTH - frame().padRight}
                                y1={scaleY(tick, props.yDomain, frame())}
                                y2={scaleY(tick, props.yDomain, frame())}
                                class="stroke-kk-line"
                                stroke-width="1"
                                stroke-dasharray="2 4"
                                opacity="0.7"
                            />
                            <Show when={yTickLabelVisible(tick, props.yDomain, frame(), isWide())}>
                                <text
                                    x={frame().padLeft - 8}
                                    y={scaleY(tick, props.yDomain, frame()) + tickLift()}
                                    text-anchor="end"
                                    class={chartLabel({ size: labelSize() })}
                                >
                                    {formatTick(tick, yScale().step)}
                                </text>
                            </Show>
                        </g>
                    )}
                </For>
                <Show when={inDomain(0, props.yDomain)}>
                    <line
                        x1={frame().padLeft}
                        x2={VIEW_WIDTH - frame().padRight}
                        y1={zeroY()}
                        y2={zeroY()}
                        class="stroke-stone-400 dark:stroke-stone-500"
                        stroke-width="1"
                    />
                </Show>
                <Show when={inDomain(0, props.xDomain)}>
                    <line
                        x1={zeroX()}
                        x2={zeroX()}
                        y1={frame().padTop}
                        y2={frame().height - frame().padBottom}
                        class="stroke-stone-400 dark:stroke-stone-500"
                        stroke-width="1"
                    />
                </Show>
                <For each={props.series}>
                    {(entry) => (
                        <g>
                            <Show when={entry.area}>
                                <path
                                    d={areaPath(entry.points, props.xDomain, props.yDomain, frame())}
                                    class="fill-emerald-500/10"
                                    stroke="none"
                                />
                            </Show>
                            <path
                                d={smoothPath(entry.points, props.xDomain, props.yDomain, frame())}
                                fill="none"
                                class={seriesStroke({ tone: entry.tone })}
                                stroke={entry.stroke}
                                stroke-width={entry.width ?? 2}
                                stroke-dasharray={entry.dash}
                                stroke-linejoin="round"
                                stroke-linecap="round"
                            />
                        </g>
                    )}
                </For>
                <Show when={showsOrigin()}>
                    <rect
                        x={zeroX() - 3.5}
                        y={zeroY() - 3.5}
                        width="7"
                        height="7"
                        data-mark="point"
                        class="fill-emerald-600 dark:fill-emerald-400"
                    />
                </Show>
                <Show when={guideGeometry()}>
                    {(geometry) => (
                        <g>
                            <line
                                x1={geometry().lossX}
                                x2={geometry().lossX}
                                y1={geometry().lossBottom}
                                y2={geometry().levelY}
                                class="stroke-stone-500 dark:stroke-stone-200"
                                stroke-width="1.5"
                                stroke-dasharray={GUIDE_DASH.vertical}
                            />
                            <line
                                x1={geometry().gainX}
                                x2={geometry().gainX}
                                y1={geometry().zeroY}
                                y2={geometry().levelY}
                                class="stroke-stone-500 dark:stroke-stone-200"
                                stroke-width="1.5"
                                stroke-dasharray={GUIDE_DASH.vertical}
                            />
                            <line
                                x1={geometry().lossX}
                                x2={geometry().gainX}
                                y1={geometry().levelY}
                                y2={geometry().levelY}
                                class="stroke-stone-500 dark:stroke-stone-200"
                                stroke-width="1.5"
                                stroke-dasharray={GUIDE_DASH.horizontal}
                            />
                            <rect
                                x={geometry().lossX - 4}
                                y={geometry().lossBottom - 4}
                                width="8"
                                height="8"
                                data-mark="point"
                                class={seriesDot({ tone: "signal" })}
                            />
                            <rect
                                x={geometry().gainX - 4}
                                y={geometry().levelY - 4}
                                width="8"
                                height="8"
                                data-mark="point"
                                class={seriesDot({ tone: "signal" })}
                            />
                            <text
                                x={geometry().lossLabelX}
                                y={geometry().lossLabelY}
                                text-anchor="middle"
                                class={chartLabel({ size: labelSize() })}
                            >
                                {geometry().lossLabel}
                            </text>
                            <text
                                x={geometry().gainLabelX}
                                y={geometry().gainLabelY}
                                text-anchor="middle"
                                class={chartLabel({ size: labelSize() })}
                            >
                                {geometry().gainLabel}
                            </text>
                        </g>
                    )}
                </Show>
                <Show when={probe() !== null}>
                    <line
                        x1={probe() ?? 0}
                        x2={probe() ?? 0}
                        y1={frame().padTop}
                        y2={frame().height - frame().padBottom}
                        class="stroke-stone-400 dark:stroke-stone-500"
                        stroke-width="1"
                        stroke-dasharray="3 3"
                    />
                    <For each={snapped()}>
                        {(mark) => (
                            <Show when={mark}>
                                {(point) => (
                                    <rect
                                        x={scaleX(point().x, props.xDomain, frame()) - 4}
                                        y={scaleY(point().y, props.yDomain, frame()) - 4}
                                        width="8"
                                        height="8"
                                        data-mark="point"
                                        class={seriesDot({ tone: point().tone })}
                                    />
                                )}
                            </Show>
                        )}
                    </For>
                </Show>
                <text x={axisNameX()} y={axisNameY()} text-anchor="middle" class={chartLabel({ size: labelSize() })}>
                    {props.xName}
                </text>
                <text
                    x={AXIS_VALUE_X}
                    y={axisValueY()}
                    text-anchor="middle"
                    transform={`rotate(-90 ${AXIS_VALUE_X} ${axisValueY()})`}
                    class={chartLabel({ size: labelSize() })}
                >
                    {props.yName}
                </text>
            </svg>
            <div
                aria-hidden="true"
                class={probeCard({ visible: probe() !== null })}
                style={{ left: `${probePercent()}%` }}
            >
                <p class="text-stone-600 dark:text-stone-400">{`outcome ${probeValue().toFixed(0)}`}</p>
                <For each={snapped()}>
                    {(mark) => (
                        <Show when={mark}>
                            {(point) => (
                                <p class="text-stone-900 dark:text-stone-100">{`${point().id} ${point().y.toFixed(1)}`}</p>
                            )}
                        </Show>
                    )}
                </For>
            </div>
            {props.children}
        </div>
    )
}
