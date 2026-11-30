export function initialActiveHeadingId(activeHash: string, headingIds: string[]): string | undefined {
    return activeHash.length > 0 && headingIds.includes(activeHash) ? activeHash : headingIds[0]
}
