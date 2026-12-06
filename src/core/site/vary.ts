export const NEGOTIATED_VARY_TOKENS = ["Accept", "Accept-Encoding"] as const

export const NEGOTIATED_VARY = NEGOTIATED_VARY_TOKENS.join(", ")

export function mergeVary(existingVary: string | null, ...tokens: string[]): string {
    const merged: string[] = []
    const seen = new Set<string>()
    const push = (token: string) => {
        const key = token.trim().toLowerCase()
        if (key.length === 0 || seen.has(key)) {
            return
        }
        seen.add(key)
        merged.push(key === "origin" ? "Origin" : token.trim())
    }
    for (const part of (existingVary ?? "").split(",")) {
        push(part)
    }
    for (const token of tokens) {
        push(token)
    }

    return merged.join(", ")
}

export function addOriginToVary(existingVary: string | null): string {
    return mergeVary(existingVary, "Origin")
}
