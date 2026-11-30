import { openapiJson } from "@core/site/openapi"
import { jsonResponse } from "@core/site/respond"

export function GET(): Response {
    return jsonResponse(openapiJson)
}
