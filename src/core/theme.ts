import { createColorScheme, createLocalStorage } from "@ui-sdk/core"

export const THEME_KEY = "kk-color-scheme"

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

export const colorScheme = createColorScheme({
    storage: createLocalStorage(THEME_KEY),
    global: true,
})
