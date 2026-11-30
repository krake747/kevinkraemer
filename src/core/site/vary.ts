export function addOriginToVary(existingVary: string | null): string {
    const seen = new Set(
        (existingVary ?? "")
            .split(",")
            .map((part) => part.trim().toLowerCase())
            .filter((part) => part.length > 0),
    )
    seen.add("origin")
    return [...seen].map((part) => (part === "origin" ? "Origin" : part)).join(", ")
}
