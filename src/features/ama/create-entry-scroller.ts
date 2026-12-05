function focusEntry(id: number) {
    requestAnimationFrame(() => {
        const target = document.querySelector(`[data-ama-entry="${id}"]`)
        if (target instanceof HTMLElement) {
            target.focus({ preventScroll: true })
        }
    })
}

export function createAmaEntryScroller(prefersReducedMotion: () => boolean) {
    const revealEntry = (id: number) => {
        requestAnimationFrame(() => {
            const target = document.querySelector(`[data-ama-entry="${id}"]`)
            if (!(target instanceof HTMLElement)) {
                return
            }
            target.focus({ preventScroll: true })
            const rect = target.getBoundingClientRect()
            if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
                return
            }
            target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" })
        })
    }

    return { focusEntry, revealEntry }
}
