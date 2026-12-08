import { defineMiddleware } from "void"

import { handleNegotiatedRequest } from "../src/core/site/negotiation-handler.ts"

export default defineMiddleware((c, next) => {
    const forwarded = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
    const ip = c.req.header("cf-connecting-ip") ?? (forwarded.length > 0 ? forwarded : undefined)
    return handleNegotiatedRequest(c.req.raw, {
        ip,
        next: async () => {
            await next()
            return c.res
        },
        fetchOrigin: (input, init) => c.env.ASSETS.fetch(new Request(input, init)),
    })
})
