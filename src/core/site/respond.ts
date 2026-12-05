export const escapeXml = (rawText: string): string =>
    rawText
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&apos;")

export function xmlResponse(body: string): Response {
    return new Response(body, {
        headers: { "Content-Type": "application/xml" },
    })
}

export const JSON_CONTENT_TYPE = "application/json; charset=utf-8"

export function jsonResponse(body: string): Response {
    return new Response(body, {
        headers: { "Content-Type": JSON_CONTENT_TYPE },
    })
}

export function textResponse(body: string): Response {
    return new Response(body, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    })
}

export function htmlResponse(body: string): Response {
    return new Response(body, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
    })
}
