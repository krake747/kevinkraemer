import { ManagedRuntime } from "effect"

import { type EdgeContext, handleNegotiatedRequest } from "../../src/core/site/negotiation-handler.ts"
import { RateLimiter } from "../../src/core/site/negotiation-rate-limit.ts"

const runtime = ManagedRuntime.make(RateLimiter.layer)

export default (request: Request, context: EdgeContext): Promise<Response> =>
    runtime.runPromise(handleNegotiatedRequest(request, context))

export const config = {
    path: "/*",
}
