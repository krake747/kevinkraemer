import { createMediaQuery } from "@solid-primitives/media"

export function createPrefersReducedMotion() {
    return createMediaQuery("(prefers-reduced-motion: reduce)")
}
