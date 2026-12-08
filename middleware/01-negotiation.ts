import { ManagedRuntime } from "effect"
import { defineMiddleware } from "void"

import { handleNegotiatedRequest } from "../src/core/site/negotiation-handler.ts"
import { RateLimiter } from "../src/core/site/negotiation-rate-limit.ts"

const runtime = ManagedRuntime.make(RateLimiter.layer)

export default defineMiddleware((c, next) => {
    const forwarded = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
    const ip = c.req.header("cf-connecting-ip") ?? (forwarded.length > 0 ? forwarded : undefined)
    return runtime.runPromise(
        handleNegotiatedRequest(c.req.raw, {
            ip,
            next: async () => {
                await next()
                return c.res
            },
            fetchOrigin: (input, init) => c.env.ASSETS.fetch(new Request(input, init)),
        }),
    )
})
