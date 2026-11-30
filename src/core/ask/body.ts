export const MAX_BODY_BYTES = 16_384

const encoder = new TextEncoder()

export function bodyExceedsCap(body: string): boolean {
    return encoder.encode(body).length > MAX_BODY_BYTES
}
