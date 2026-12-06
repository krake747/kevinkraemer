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

export type ThemeOrigin = { x: number; y: number }

export function applyThemeChange(updateTheme: () => void, scan: boolean, origin?: ThemeOrigin) {
    if (!scan || typeof document.startViewTransition !== "function") {
        applyWithoutTransitions(updateTheme)

        return
    }
    const root = document.documentElement
    const id = String(++scanId)
    const x = origin?.x ?? window.innerWidth / 2
    const y = origin?.y ?? window.innerHeight / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 2
    root.classList.add("disable-transitions")
    root.dataset.themeReveal = id
    root.style.setProperty("--theme-reveal-x", `${x}px`)
    root.style.setProperty("--theme-reveal-y", `${y}px`)
    root.style.setProperty("--theme-reveal-radius", `${radius}px`)
    const reset = () => {
        if (root.dataset.themeReveal !== id) {
            return
        }
        root.classList.remove("disable-transitions")
        delete root.dataset.themeReveal
        root.style.removeProperty("--theme-reveal-x")
        root.style.removeProperty("--theme-reveal-y")
        root.style.removeProperty("--theme-reveal-radius")
    }
    try {
        const transition = document.startViewTransition(updateTheme)
        void transition.finished.catch(() => {}).finally(reset)
    } catch {
        reset()
        applyWithoutTransitions(updateTheme)
    }
}

export const colorScheme = createColorScheme({
    storage: createLocalStorage(THEME_KEY),
    global: true,
})
