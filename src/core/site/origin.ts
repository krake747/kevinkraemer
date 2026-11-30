export function originFor(baseUrl: string): string {
    return baseUrl.replace(/\/+$/, "")
}
