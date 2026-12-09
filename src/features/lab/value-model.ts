import { PROSPECT_MEDIANS, prospectCertaintyEquivalent, prospectValue, type ProspectResult } from "@core/lab/prospect"
import type { LineChartSeries } from "@pattern/line-chart"
import { createMemo, createSignal } from "solid-js"

export type LabValueParams = {
    alpha: number
    beta: number
    lambda: number
}

export function createLabValueModel(initial: LabValueParams = PROSPECT_MEDIANS) {
    const [alpha, setAlpha] = createSignal(initial.alpha)
    const [beta, setBeta] = createSignal(initial.beta)
    const [lambda, setLambda] = createSignal(initial.lambda)
    const params = (): LabValueParams => ({ alpha: alpha(), beta: beta(), lambda: lambda() })
    const setParam = (name: keyof LabValueParams, value: number) => {
        if (name === "alpha") {
            setAlpha(value)

            return
        }
        if (name === "beta") {
            setBeta(value)

            return
        }
        setLambda(value)
    }
    const reset = () => {
        setAlpha(PROSPECT_MEDIANS.alpha)
        setBeta(PROSPECT_MEDIANS.beta)
        setLambda(PROSPECT_MEDIANS.lambda)
    }
    const sample = (current: LabValueParams, from: number, to: number, count: number) => {
        const points: Array<{ x: number; y: number }> = []
        for (let index = 0; index < count; index += 1) {
            const x = from + ((to - from) * index) / (count - 1)
            const result: ProspectResult = prospectValue(x, current.alpha, current.beta, current.lambda)
            points.push({ x, y: result.ok ? result.value : 0 })
        }

        return points
    }
    const yours = createMemo(() => sample(params(), -400, 400, 161))
    const textbook = createMemo(() => sample(PROSPECT_MEDIANS, -400, 400, 161))
    const series = createMemo((): Array<LineChartSeries> => {
        return [
            { id: "textbook", tone: "ghost", points: textbook(), dash: "5 4", width: 1.5 },
            { id: "yours", tone: "signal", points: yours(), width: 2.5, area: true },
        ]
    })
    const lossLevel = createMemo(() => {
        const loss = prospectValue(-100, alpha(), beta(), lambda())
        if (!loss.ok) {
            return undefined
        }

        return -loss.value
    })
    const lossEquivalent = createMemo(() => {
        const level = lossLevel()
        if (level === undefined) {
            return undefined
        }
        const back = prospectCertaintyEquivalent(level, alpha(), beta(), lambda())
        if (!back.ok) {
            return undefined
        }

        return back.value
    })

    return { alpha, beta, lambda, params, setParam, reset, series, lossLevel, lossEquivalent }
}

export type LabValueModel = ReturnType<typeof createLabValueModel>
