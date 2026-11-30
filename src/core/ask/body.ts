export const MAX_BODY_BYTES = 16_384

const utf8Encoder = new TextEncoder()

export function bodyExceedsByteLimit(body: string): boolean {
    return utf8Encoder.encode(body).length > MAX_BODY_BYTES
}
