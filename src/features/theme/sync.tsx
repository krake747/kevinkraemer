import { colorScheme, applyWithoutTransitions } from "@core/theme"
import { themeColorDark, themeColorLight } from "@pattern/seo"
import { usePreference } from "@ui-sdk/solid/preferences"
import { createEffect } from "solid-js"

function syncThemeColor(dark: boolean): void {
    const content = dark ? themeColorDark : themeColorLight
    let meta = document.querySelector('meta[name="theme-color"]:not([media])')
    if (meta === null) {
        meta = document.createElement("meta")
        meta.setAttribute("name", "theme-color")
        document.head.append(meta)
    }
    meta.setAttribute("content", content)
}

function isDarkIcon(link: Element): boolean {
    return link.getAttribute("media") === "(prefers-color-scheme: dark)"
}

function syncFavicons(dark: boolean): void {
    for (const link of document.querySelectorAll('link[rel="icon"][media]')) {
        link.setAttribute("media", isDarkIcon(link) === dark ? "all" : "not all")
    }
}

export function ThemeSync() {
    const scheme = usePreference(colorScheme)

    createEffect(
        () => scheme().resolved,
        (resolved) => {
            const dark = resolved === "dark"
            applyWithoutTransitions(() => {
                syncThemeColor(dark)
                syncFavicons(dark)
            })
        },
    )

    return null
}
