export function mergeVary(existing: string | null): string {
    const seen = new Set(
        (existing ?? "")
            .split(",")
            .map((part) => part.trim().toLowerCase())
            .filter((part) => part.length > 0),
    )
    seen.add("origin")
    return [...seen].map((part) => (part === "origin" ? "Origin" : part)).join(", ")
}
