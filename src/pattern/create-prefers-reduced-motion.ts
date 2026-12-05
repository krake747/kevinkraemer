import { createMediaQuery } from "@solid-primitives/media"

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)"

export function createPrefersReducedMotion() {
    return createMediaQuery(REDUCED_MOTION_QUERY)
}

export function prefersReducedMotionNow(): boolean {
    return window.matchMedia(REDUCED_MOTION_QUERY).matches
}
