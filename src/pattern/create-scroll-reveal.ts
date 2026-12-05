import { createPrefersReducedMotion } from "@pattern/create-prefers-reduced-motion"
import { makeIntersectionObserver } from "@solid-primitives/intersection-observer"
import { clamp } from "@ui-sdk/core/number"
import { onCleanup } from "solid-js"

export function createScrollReveal() {
    const prefersReducedMotion = createPrefersReducedMotion()
    const revealItems = (sectionElement: Element, shouldStagger: boolean) => {
        sectionElement.querySelectorAll(".reveal-item").forEach((revealItem, itemIndex) => {
            if (shouldStagger && !prefersReducedMotion() && revealItem instanceof HTMLElement) {
                revealItem.style.animationDelay = `calc(var(--kk-stagger) * ${clamp(itemIndex, 0, 3)})`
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
