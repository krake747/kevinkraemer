import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const THEME_KEY = "kk-color-scheme"

let sweepId = 0

export function applyWithoutTransitions(updateTheme: () => void) {
    const root = document.documentElement
    root.classList.add("disable-transitions")
    updateTheme()
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            root.classList.remove("disable-transitions")
        })
    })
}

export function applyThemeChange(updateTheme: () => void, sweep: boolean) {
    if (!sweep || typeof document.startViewTransition !== "function") {
        applyWithoutTransitions(updateTheme)

        return
    }
    const root = document.documentElement
    const id = String(++sweepId)
    root.classList.add("disable-transitions")
    root.dataset.themeSweep = id
    try {
        const transition = document.startViewTransition(updateTheme)
        void transition.finished
            .catch(() => {})
            .finally(() => {
                root.classList.remove("disable-transitions")
                if (root.dataset.themeSweep === id) {
                    delete root.dataset.themeSweep
                }
            })
    } catch {
        root.classList.remove("disable-transitions")
        delete root.dataset.themeSweep
        applyWithoutTransitions(updateTheme)
    }
}

export const colorScheme = createColorScheme({
    storage: createLocalStorage(THEME_KEY),
    global: true,
})
