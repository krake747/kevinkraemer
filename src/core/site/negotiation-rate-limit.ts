import { Clock, Context, Effect, Layer, Ref } from "effect"

import { problemResponse } from "./problem.ts"

const RATE_LIMIT_WINDOW_MS = 60_000
export const RATE_LIMIT_MAX_REQUESTS = 600
const RATE_LIMIT_MAX_TRACKED_IPS = 10_000

export type RateLimitDecision = {
    limited: boolean
    limit: number
    remaining: number
    resetSec: number
    retryAfterSec: number
}

export type RateLimitStore = Map<string, Array<number>>

export function createRateLimitStore(): RateLimitStore {
    return new Map()
}

function pruneExpired(store: RateLimitStore, nowMs: number): void {
    if (store.size <= 1000) {
        return
    }
    for (const [ip, stamps] of store) {
        if (stamps.every((stamp) => stamp <= nowMs - RATE_LIMIT_WINDOW_MS)) {
            store.delete(ip)
        }
    }
}

export function checkRateLimit(store: RateLimitStore, clientIp: string, nowMs: number): RateLimitDecision {
    pruneExpired(store, nowMs)
    const timestamps = (store.get(clientIp) ?? []).filter((timestamp) => timestamp > nowMs - RATE_LIMIT_WINDOW_MS)
    const limited = timestamps.length >= RATE_LIMIT_MAX_REQUESTS
    if (!limited) {
        timestamps.push(nowMs)
    }
    if (timestamps.length === 0) {
        store.delete(clientIp)
    } else {
        store.set(clientIp, timestamps)
        if (store.size > RATE_LIMIT_MAX_TRACKED_IPS) {
            const oldest = store.keys().next()
            if (!oldest.done) {
                store.delete(oldest.value)
            }
        }
    }
    const oldest = timestamps[0] ?? nowMs
    const resetSec = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - nowMs) / 1000)

    return {
        limited,
        limit: RATE_LIMIT_MAX_REQUESTS,
        remaining: limited ? 0 : RATE_LIMIT_MAX_REQUESTS - timestamps.length,
        resetSec: Math.max(resetSec, 0),
        retryAfterSec: limited ? Math.max(resetSec, 1) : 0,
    }
}

export class RateLimiter extends Context.Service<
    RateLimiter,
    {
        readonly check: (clientIp: string) => Effect.Effect<RateLimitDecision>
    }
>()("kevinkraemer/site/RateLimiter") {
    static readonly layer = Layer.effect(
        RateLimiter,
        Effect.gen(function* () {
            const hits = yield* Ref.make(createRateLimitStore())
            return {
                check: (clientIp: string) =>
                    Effect.gen(function* () {
                        const nowMs = yield* Clock.currentTimeMillis
                        return yield* Ref.modify(hits, (store) => {
                            const decision = checkRateLimit(store, clientIp, nowMs)
                            return [decision, store] as const
                        })
                    }),
            }
        }),
    )
}

export function rateLimitHeaders(decision: RateLimitDecision): Record<string, string> {
    const headers: Record<string, string> = {
        "RateLimit-Limit": String(decision.limit),
        "RateLimit-Remaining": String(decision.remaining),
        "RateLimit-Reset": String(decision.resetSec),
    }
    if (decision.limited) {
        headers["Retry-After"] = String(decision.retryAfterSec)
    }

    return headers
}

export function rateLimitedResponse(retryAfterSec: number): Response {
    return problemResponse(
        {
            status: 429,
            code: "RATE_LIMITED",
            detail: "Too many requests from this address.",
            hint: "Wait before retrying, cache Vary-aware, or prefer /llms-full.txt and /rss.xml over polling pages.",
        },
        { "Retry-After": String(retryAfterSec) },
    )
}
