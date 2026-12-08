import type { ComponentProps } from "@solidjs/web"
import { cx } from "@ui/cva.config"
import { For, omit } from "solid-js"

type LineChartPoint = {
    x: number
    y: number
}

export type LineChartSeries = {
    id: string
    points: Array<LineChartPoint>
    stroke?: string
    dash?: string
    width?: number
}

type LineChartProps = ComponentProps<"div"> & {
    series: Array<LineChartSeries>
    xDomain: readonly [number, number]
    yDomain: readonly [number, number]
    xName: string
    yName: string
    height?: number
}

const VIEW_WIDTH = 600
const VIEW_HEIGHT = 320
const PAD_LEFT = 44
const PAD_RIGHT = 12
const PAD_TOP = 12
const PAD_BOTTOM = 28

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

function toPath(
    points: Array<LineChartPoint>,
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
): string {
    return points
        .map((point) => `${scaleX(point.x, xDomain).toFixed(1)},${scaleY(point.y, yDomain).toFixed(1)}`)
        .join(" ")
}

export function LineChart(props: LineChartProps) {
    const rest = omit(props, "class", "children", "series", "xDomain", "yDomain", "xName", "yName", "height")
    const height = () => props.height ?? VIEW_HEIGHT
    const zeroY = () => scaleY(0, props.yDomain)
    const zeroX = () => scaleX(0, props.xDomain)

    return (
        <div {...rest} class={cx("w-full", props.class)}>
            <svg
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                style={{ height: `${height()}px` }}
                class="h-auto w-full"
                role="img"
                aria-hidden={rest["aria-label"] === undefined ? false : undefined}
            >
                <line
                    x1={PAD_LEFT}
                    x2={VIEW_WIDTH - PAD_RIGHT}
                    y1={zeroY()}
                    y2={zeroY()}
                    class="stroke-kk-line"
                    stroke-width="1"
                />
                <line
                    x1={zeroX()}
                    x2={zeroX()}
                    y1={PAD_TOP}
                    y2={VIEW_HEIGHT - PAD_BOTTOM}
                    class="stroke-kk-line"
                    stroke-width="1"
                />
                <For each={props.series}>
                    {(entry) => (
                        <polyline
                            points={toPath(entry.points, props.xDomain, props.yDomain)}
                            fill="none"
                            stroke={entry.stroke ?? "currentColor"}
                            stroke-width={entry.width ?? 2}
                            stroke-dasharray={entry.dash}
                            stroke-linejoin="round"
                            stroke-linecap="round"
                        />
                    )}
                </For>
                <text
                    x={VIEW_WIDTH - PAD_RIGHT}
                    y={VIEW_HEIGHT - 8}
                    text-anchor="end"
                    class="fill-current text-[10px] opacity-60"
                >
                    {props.xName}
                </text>
                <text x={PAD_LEFT - 6} y={PAD_TOP + 4} text-anchor="end" class="fill-current text-[10px] opacity-60">
                    {props.yName}
                </text>
            </svg>
            {props.children}
        </div>
    )
}
