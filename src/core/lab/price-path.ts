export type PricePathLeg = {
    from: number
    to: number
    points: number
    seed: number
    sigma: number
}

export const PRICE_PATH_START = 61
export const PRICE_PATH_KINK_UP = 79.31
export const PRICE_PATH_KINK_DOWN = 42.7
export const PRICE_PATH_CLOSE_PERIOD_1 = 67.1
export const PRICE_PATH_KINK_PERIOD_2 = 46.97
export const PRICE_PATH_CLOSE_PERIOD_2 = 73.81

const PRICE_PATH_LEG_POINTS_1 = 1470
const PRICE_PATH_LEG_POINTS_2 = 1050

export const PRICE_PATH_LEGS = {
    udpClimb: {
        from: PRICE_PATH_START,
        to: PRICE_PATH_KINK_UP,
        points: PRICE_PATH_LEG_POINTS_1,
        seed: 9001,
        sigma: 0.2,
    },
    udpFall: {
        from: PRICE_PATH_KINK_UP,
        to: PRICE_PATH_CLOSE_PERIOD_1,
        points: PRICE_PATH_LEG_POINTS_2,
        seed: 9002,
        sigma: 0.2,
    },
    dupDip: { from: PRICE_PATH_START, to: PRICE_PATH_KINK_DOWN, points: PRICE_PATH_LEG_POINTS_1, seed: 3, sigma: 0.15 },
    dupClimb: {
        from: PRICE_PATH_KINK_DOWN,
        to: PRICE_PATH_CLOSE_PERIOD_1,
        points: PRICE_PATH_LEG_POINTS_2,
        seed: 9002,
        sigma: 0.2,
    },
    period2Dip: {
        from: PRICE_PATH_CLOSE_PERIOD_1,
        to: PRICE_PATH_KINK_PERIOD_2,
        points: PRICE_PATH_LEG_POINTS_1,
        seed: 123,
        sigma: 0.2,
    },
    period2Climb: {
        from: PRICE_PATH_KINK_PERIOD_2,
        to: PRICE_PATH_CLOSE_PERIOD_2,
        points: PRICE_PATH_LEG_POINTS_2,
        seed: 321,
        sigma: 0.2,
    },
} as const satisfies Record<string, PricePathLeg>

function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let mixed = state
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1)
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)

        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
    }
}

function createSeededGaussian(seed: number): () => number {
    const rand = createSeededRandom(seed)
    let spare: number | undefined

    return () => {
        const held = spare
        if (held !== undefined) {
            spare = undefined

            return held
        }
        let u = 0
        let v = 0
        let s = 0
        do {
            u = rand() * 2 - 1
            v = rand() * 2 - 1
            s = u * u + v * v
        } while (s >= 1 || s === 0)
        const scale = Math.sqrt((-2 * Math.log(s)) / s)
        spare = v * scale

        return u * scale
    }
}

export function generateLeg(leg: PricePathLeg): Array<number> {
    if (!Number.isFinite(leg.from) || !Number.isFinite(leg.to) || !Number.isFinite(leg.sigma)) {
        return []
    }
    if (!Number.isInteger(leg.points) || leg.points <= 0) {
        return []
    }
    if (leg.points === 1) {
        return [leg.from]
    }

    const last = leg.points - 1
    const next = createSeededGaussian(leg.seed)
    const cum: Array<number> = [0]
    let running = 0
    for (let index = 0; index < last; index += 1) {
        running += next() * leg.sigma
        cum.push(running)
    }

    const total = running
    const path: Array<number> = []
    for (let index = 0; index < leg.points; index += 1) {
        const drift = leg.from + ((leg.to - leg.from) * index) / last
        const noise = (cum[index] ?? 0) - (index / last) * total
        path.push(drift + noise)
    }

    return path
}

export function appendLegs(first: Array<number>, second: Array<number>): Array<number> {
    if (first.length === 0) {
        return [...second]
    }
    if (second.length === 0) {
        return [...first]
    }

    return [...first.slice(0, -1), ...second]
}

export function downsampleValues(values: Array<number>, maxPoints: number): Array<number> {
    if (values.length === 0) {
        return []
    }
    if (!Number.isInteger(maxPoints) || maxPoints <= 0) {
        return []
    }
    if (values.length <= maxPoints) {
        return [...values]
    }
    if (maxPoints === 1) {
        const first = values[0]
        return first === undefined ? [] : [first]
    }

    const sampled: Array<number> = []
    for (let index = 0; index < maxPoints; index += 1) {
        const source = Math.round((index * (values.length - 1)) / (maxPoints - 1))
        sampled.push(values[source] ?? 0)
    }

    return sampled
}

export type PricePathSummary = {
    start: number
    close: number
    closeReturn: number
    min: number
    max: number
    belowStart: number
}

export function summarizePricePath(values: Array<number>): PricePathSummary | undefined {
    const start = values[0]
    const close = values[values.length - 1]
    if (start === undefined || close === undefined) {
        return undefined
    }

    let min = start
    let max = start
    let belowStart = 0
    for (const value of values) {
        if (value < min) {
            min = value
        }
        if (value > max) {
            max = value
        }
        if (value < start) {
            belowStart += 1
        }
    }

    return { start, close, closeReturn: close / start - 1, min, max, belowStart }
}
