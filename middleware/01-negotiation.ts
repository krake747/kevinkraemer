import { defineMiddleware } from "void"

import negotiate from "../netlify/edge-functions/markdown.ts"

export default defineMiddleware((c, next) => {
    const forwarded = c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ?? ""
    const ip = c.req.header("cf-connecting-ip") ?? (forwarded.length > 0 ? forwarded : undefined)
    return negotiate(c.req.raw, {
        ip,
        next: async () => {
            await next()
            return c.res
        },
        fetchOrigin: (input, init) => c.env.ASSETS.fetch(new Request(input, init)),
    })
})
