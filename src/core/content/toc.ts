export function initialActive(hash: string, ids: string[]): string | undefined {
    return hash.length > 0 && ids.includes(hash) ? hash : ids[0]
}
