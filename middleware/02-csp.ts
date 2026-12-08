import { defineMiddleware } from "void"

let cachedPolicy: string | null | undefined

async function readPolicy(fetchAsset: () => Promise<Response>): Promise<string | null> {
    try {
        const response = await fetchAsset()
        return response.ok ? await response.text() : null
    } catch {
        return null
    }
}

export default defineMiddleware(async (c, next) => {
    await next()
    if (cachedPolicy === undefined) {
        cachedPolicy = await readPolicy(() => c.env.ASSETS.fetch(new Request(new URL("/csp.txt", c.req.raw.url))))
    }
    if (cachedPolicy === null) {
        return
    }
    const headers = new Headers(c.res.headers)
    headers.set("Content-Security-Policy", cachedPolicy)
    c.res = new Response(c.res.body, {
        status: c.res.status,
        statusText: c.res.statusText,
        headers,
    })
})
