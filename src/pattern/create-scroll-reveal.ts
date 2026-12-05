import { makeIntersectionObserver } from "@solid-primitives/intersection-observer"
import { createMediaQuery } from "@solid-primitives/media"
import { clamp } from "@ui-sdk/core/number"
import { onCleanup } from "solid-js"

export function createScrollReveal() {
    const prefersReducedMotion = createMediaQuery("(prefers-reduced-motion: reduce)")
    const revealItems = (sectionElement: Element, shouldStagger: boolean) => {
        sectionElement.querySelectorAll(".reveal-item").forEach((revealItem, itemIndex) => {
            if (shouldStagger && !prefersReducedMotion() && revealItem instanceof HTMLElement) {
                revealItem.style.animationDelay = `${clamp(itemIndex, 0, 3) * 40}ms`
            }
            revealItem.classList.add("is-visible")
        })
    }
    const { add, remove, stop } = makeIntersectionObserver(
        [],
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    revealItems(entry.target, true)
                    remove(entry.target)
                }
            })
        },
        { threshold: 0.1 },
    )

    onCleanup(stop)

    return (element: Element) => {
        if (element.getBoundingClientRect().bottom < 0) {
            revealItems(element, false)

            return
        }
        add(element)
    }
}
