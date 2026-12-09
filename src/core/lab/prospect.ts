type ProspectErrorKind = "NonFiniteInput" | "OutOfRangeParameter" | "UndefinedPower"

type ProspectError = {
    kind: ProspectErrorKind
}

export type ProspectResult = { ok: true; value: number } | { ok: false; error: ProspectError }

export const PROSPECT_MEDIANS = {
    alpha: 0.88,
    beta: 0.88,
    lambda: 2.25,
} as const

function isFiniteNumber(candidate: number): boolean {
    return Number.isFinite(candidate)
}

function safePower(base: number, exponent: number): ProspectResult {
    if (!isFiniteNumber(base) || !isFiniteNumber(exponent)) {
        return { ok: false, error: { kind: "NonFiniteInput" } }
    }
    const value = Math.pow(base, exponent)
    if (!isFiniteNumber(value)) {
        return { ok: false, error: { kind: "UndefinedPower" } }
    }

    return { ok: true, value }
}

function validateProspectInputs(x: number, alpha: number, beta: number, lambda: number): ProspectError | undefined {
    if (!isFiniteNumber(x) || !isFiniteNumber(alpha) || !isFiniteNumber(beta) || !isFiniteNumber(lambda)) {
        return { kind: "NonFiniteInput" }
    }
    if (lambda < 0) {
        return { kind: "OutOfRangeParameter" }
    }

    return undefined
}

export function prospectValue(x: number, alpha: number, beta: number, lambda: number): ProspectResult {
    const error = validateProspectInputs(x, alpha, beta, lambda)
    if (error !== undefined) {
        return { ok: false, error }
    }
    if (x >= 0) {
        return safePower(x, alpha)
    }
    const magnitude = safePower(-x, beta)
    if (!magnitude.ok) {
        return magnitude
    }
    const value = -lambda * magnitude.value
    if (!isFiniteNumber(value)) {
        return { ok: false, error: { kind: "UndefinedPower" } }
    }

    return { ok: true, value }
}

export function prospectCertaintyEquivalent(
    value: number,
    alpha: number,
    beta: number,
    lambda: number,
): ProspectResult {
    const error = validateProspectInputs(value, alpha, beta, lambda)
    if (error !== undefined) {
        return { ok: false, error }
    }
    if (alpha === 0 || beta === 0) {
        return { ok: false, error: { kind: "OutOfRangeParameter" } }
    }
    if (value >= 0) {
        return safePower(value, 1 / alpha)
    }
    if (lambda === 0) {
        return { ok: false, error: { kind: "OutOfRangeParameter" } }
    }
    const scaled = -value / lambda
    const root = safePower(scaled, 1 / beta)
    if (!root.ok) {
        return root
    }

    return { ok: true, value: -root.value }
}
