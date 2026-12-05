import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const THEME_KEY = "kk-color-scheme"

let scanId = 0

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

export function applyThemeChange(updateTheme: () => void, scan: boolean) {
    if (!scan || typeof document.startViewTransition !== "function") {
        applyWithoutTransitions(updateTheme)

        return
    }
    const root = document.documentElement
    const id = String(++scanId)
    root.classList.add("disable-transitions")
    root.dataset.themeScan = id
    try {
        const transition = document.startViewTransition(updateTheme)
        void transition.finished
            .catch(() => {})
            .finally(() => {
                root.classList.remove("disable-transitions")
                if (root.dataset.themeScan === id) {
                    delete root.dataset.themeScan
                }
            })
    } catch {
        root.classList.remove("disable-transitions")
        delete root.dataset.themeScan
        applyWithoutTransitions(updateTheme)
    }
}

export const colorScheme = createColorScheme({
    storage: createLocalStorage(THEME_KEY),
    global: true,
})
