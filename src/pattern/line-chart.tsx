import type { ComponentProps } from "@solidjs/web"
import { cx } from "@ui/cva.config"
import { For, Show, createMemo, createSignal, omit } from "solid-js"

type LineChartPoint = {
    x: number
    y: number
}

export type LineChartSeries = {
    id: string
    points: Array<LineChartPoint>
    tone?: "signal" | "ghost"
    stroke?: string
    dash?: string
    width?: number
    area?: boolean
}

type LineChartProps = ComponentProps<"div"> & {
    series: Array<LineChartSeries>
    xDomain: readonly [number, number]
    yDomain: readonly [number, number]
    xName: string
    yName: string
}

const VIEW_WIDTH = 600
const VIEW_HEIGHT = 340
const PAD_LEFT = 46
const PAD_RIGHT = 14
const PAD_TOP = 14
const PAD_BOTTOM = 30

const TONE_STROKE = {
    signal: "stroke-emerald-700 dark:stroke-emerald-400",
    ghost: "stroke-stone-400 dark:stroke-stone-500",
} as const

const TONE_DOT = {
    signal: "fill-emerald-700 dark:fill-emerald-400",
    ghost: "fill-stone-400 dark:fill-stone-500",
} as const

function scaleX(value: number, domain: readonly [number, number]): number {
    const [low, high] = domain
    if (high === low) {
        return PAD_LEFT
    }

    return PAD_LEFT + ((value - low) / (high - low)) * (VIEW_WIDTH - PAD_LEFT - PAD_RIGHT)
}

function scaleY(value: number, domain: readonly [number, number]): number {
    const [low, high] = domain
    if (high === low) {
        return VIEW_HEIGHT - PAD_BOTTOM
    }

    return VIEW_HEIGHT - PAD_BOTTOM - ((value - low) / (high - low)) * (VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM)
}

function inDomain(value: number, domain: readonly [number, number]): boolean {
    return value >= domain[0] && value <= domain[1]
}

function invertX(pixel: number, domain: readonly [number, number]): number {
    const [low, high] = domain

    return low + ((pixel - PAD_LEFT) / (VIEW_WIDTH - PAD_LEFT - PAD_RIGHT)) * (high - low)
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
): Array<PlotPoint> {
    return points.map((point) => ({ x: scaleX(point.x, xDomain), y: scaleY(point.y, yDomain) }))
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
): string {
    const plotted = toPlotPoints(points, xDomain, yDomain)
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
): string {
    const line = smoothPath(points, xDomain, yDomain)
    if (line === "" || points.length === 0) {
        return ""
    }
    const first = points[0]
    const last = points[points.length - 1]
    if (first === undefined || last === undefined) {
        return ""
    }
    const baseline = scaleY(0, yDomain)

    return `${line}L${scaleX(last.x, xDomain).toFixed(1)},${baseline.toFixed(1)}L${scaleX(first.x, xDomain).toFixed(1)},${baseline.toFixed(1)}Z`
}

export function LineChart(props: LineChartProps) {
    const rest = omit(props, "class", "children", "series", "xDomain", "yDomain", "xName", "yName", "aria-label")
    const [probe, setProbe] = createSignal<number | null>(null)
    const zeroY = () => scaleY(0, props.yDomain)
    const zeroX = () => scaleX(0, props.xDomain)
    const showsOrigin = () => inDomain(0, props.xDomain) && inDomain(0, props.yDomain)
    const xScale = createMemo(() => niceTicks(props.xDomain[0] ?? 0, props.xDomain[1] ?? 0, 4))
    const yScale = createMemo(() => niceTicks(props.yDomain[0] ?? 0, props.yDomain[1] ?? 0, 4))
    const snapped = createMemo(() => {
        const pixel = probe()
        if (pixel === null) {
            return undefined
        }
        const value = invertX(pixel, props.xDomain)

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

        return Math.max(16, Math.min(84, raw))
    }
    const probeValue = () => {
        const pixel = probe()
        if (pixel === null) {
            return 0
        }

        return invertX(pixel, props.xDomain)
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
        const pixel = ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH
        setProbe(Math.max(PAD_LEFT, Math.min(VIEW_WIDTH - PAD_RIGHT, pixel)))
    }

    return (
        <div {...rest} class={cx("relative w-full touch-pan-y select-none", props.class)}>
            <svg
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                class="h-auto w-full cursor-crosshair"
                role="img"
                aria-label={props["aria-label"]}
                onPointerMove={handleMove}
                onPointerLeave={() => setProbe(null)}
            >
                <For each={xScale().ticks}>
                    {(tick) => (
                        <g>
                            <line
                                x1={scaleX(tick, props.xDomain)}
                                x2={scaleX(tick, props.xDomain)}
                                y1={PAD_TOP}
                                y2={VIEW_HEIGHT - PAD_BOTTOM}
                                class="stroke-kk-line"
                                stroke-width="1"
                                stroke-dasharray="2 4"
                                opacity="0.7"
                            />
                            <text
                                x={scaleX(tick, props.xDomain)}
                                y={VIEW_HEIGHT - 10}
                                text-anchor="middle"
                                class="fill-stone-500 font-mono text-[10px] tabular-nums dark:fill-stone-400"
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
                                x1={PAD_LEFT}
                                x2={VIEW_WIDTH - PAD_RIGHT}
                                y1={scaleY(tick, props.yDomain)}
                                y2={scaleY(tick, props.yDomain)}
                                class="stroke-kk-line"
                                stroke-width="1"
                                stroke-dasharray="2 4"
                                opacity="0.7"
                            />
                            <text
                                x={PAD_LEFT - 8}
                                y={scaleY(tick, props.yDomain) + 3}
                                text-anchor="end"
                                class="fill-stone-500 font-mono text-[10px] tabular-nums dark:fill-stone-400"
                            >
                                {formatTick(tick, yScale().step)}
                            </text>
                        </g>
                    )}
                </For>
                <Show when={inDomain(0, props.yDomain)}>
                    <line
                        x1={PAD_LEFT}
                        x2={VIEW_WIDTH - PAD_RIGHT}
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
                        y1={PAD_TOP}
                        y2={VIEW_HEIGHT - PAD_BOTTOM}
                        class="stroke-stone-400 dark:stroke-stone-500"
                        stroke-width="1"
                    />
                </Show>
                <For each={props.series}>
                    {(entry) => (
                        <g>
                            <Show when={entry.area}>
                                <path
                                    d={areaPath(entry.points, props.xDomain, props.yDomain)}
                                    class="fill-emerald-500/10"
                                    stroke="none"
                                />
                            </Show>
                            <path
                                d={smoothPath(entry.points, props.xDomain, props.yDomain)}
                                fill="none"
                                class={cx(TONE_STROKE[entry.tone ?? "signal"])}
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
                    <circle cx={zeroX()} cy={zeroY()} r="3.5" class="fill-emerald-600 dark:fill-emerald-400" />
                </Show>
                <Show when={probe() !== null}>
                    <line
                        x1={probe() ?? 0}
                        x2={probe() ?? 0}
                        y1={PAD_TOP}
                        y2={VIEW_HEIGHT - PAD_BOTTOM}
                        class="stroke-stone-400 dark:stroke-stone-500"
                        stroke-width="1"
                        stroke-dasharray="3 3"
                    />
                    <For each={snapped()}>
                        {(mark) => (
                            <Show when={mark}>
                                {(point) => (
                                    <circle
                                        cx={scaleX(point().x, props.xDomain)}
                                        cy={scaleY(point().y, props.yDomain)}
                                        r="4"
                                        class={cx(TONE_DOT[point().tone])}
                                    />
                                )}
                            </Show>
                        )}
                    </For>
                </Show>
                <text
                    x={VIEW_WIDTH - PAD_RIGHT}
                    y={VIEW_HEIGHT - 10}
                    text-anchor="end"
                    class="fill-stone-500 font-mono text-[10px] dark:fill-stone-400"
                >
                    {props.xName}
                </text>
                <text
                    x={PAD_LEFT - 8}
                    y={PAD_TOP - 2}
                    text-anchor="end"
                    class="fill-stone-500 font-mono text-[10px] dark:fill-stone-400"
                >
                    {props.yName}
                </text>
            </svg>
            <div
                aria-hidden="true"
                class={cx(
                    "pointer-events-none absolute top-2 max-w-55 -translate-x-1/2 border border-kk-line bg-kk-panel px-3 py-2 font-mono text-[11px] tabular-nums transition-opacity duration-150 ease-out-quart",
                    probe() === null ? "opacity-0" : "opacity-100",
                )}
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
