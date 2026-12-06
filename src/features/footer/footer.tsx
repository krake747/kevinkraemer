import { siteContent } from "@core/content/site-content"
import { isLogsPath } from "@core/site/navigation"
import { FooterPixelAvatar, type PixelMood } from "@features/footer/pixel-avatar"
import { useLocation } from "@solidjs/router"
import { bindAvoidKeyboard } from "@ui-sdk/core"
import { Anchor } from "@ui/anchor"
import { DecorMark } from "@ui/decor-mark"
import { ZapIcon } from "@ui/icon"
import { createSignal, onSettled } from "solid-js"

const MOOD_BY_PATHNAME: Record<string, PixelMood> = {
    "/about": "wink",
    "/contact": "talk",
    "/": "scan",
}

function moodForPathname(pathname: string, night: boolean): PixelMood {
    return night || isLogsPath(pathname) ? "sleepy" : (MOOD_BY_PATHNAME[pathname] ?? "idle")
}

function isNightNow(): boolean {
    return new Date().getHours() < 6
}

export function Footer() {
    const location = useLocation()
    const [night, setNight] = createSignal(false)
    let footerElement!: HTMLElement

    onSettled(() => {
        setNight(isNightNow())
        const nightInterval = setInterval(() => {
            setNight(isNightNow())
        }, 60_000)
        const cleanupKeyboard = bindAvoidKeyboard(footerElement)

        return () => {
            clearInterval(nightInterval)
            cleanupKeyboard()
        }
    })

    return (
        <footer
            ref={footerElement}
            data-pagefind-ignore
            class="fixed right-0 bottom-0 left-0 z-40 kk-footer-h border-t border-kk-line bg-kk-ground/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm print:hidden"
        >
            <div class="flex h-full max-w-full items-stretch text-xs">
                <div class="relative flex shrink-0 items-center gap-2 border-r border-kk-line px-3 sm:px-4">
                    <FooterPixelAvatar mood={moodForPathname(location.pathname, night())} />
                    <DecorMark position="top-right" arm="short" class="rotate-180" />
                </div>
                <div class="relative hidden flex-1 items-center justify-center gap-4 border-r border-kk-line px-4 font-mono text-stone-600 sm:flex dark:border-kk-line dark:text-stone-300">
                    <div class="flex items-center gap-1.5">
                        Built with intent <ZapIcon class="inline size-4" />
                    </div>
                    <DecorMark position="top-right" arm="short" class="rotate-180" />
                </div>
                <div class="flex items-center gap-2 px-2 sm:gap-3 sm:px-4">
                    <span class="hidden font-mono text-stone-600 dark:text-stone-300">Solid</span>
                    <span class="hidden text-stone-300 dark:text-stone-700">|</span>
                    <Anchor href="/ds" variant="muted" size="xs" underline={false} class="hit-area-x-2 hit-area-y-3">
                        ~/ds
                    </Anchor>
                    <span class="text-stone-300 dark:text-stone-700">|</span>
                    <Anchor
                        href="/developers"
                        variant="muted"
                        size="xs"
                        underline={false}
                        class="hit-area-x-2 hit-area-y-3"
                    >
                        ~/developers
                    </Anchor>
                    <span class="text-stone-300 dark:text-stone-700">|</span>
                    <span class="font-mono text-xs text-stone-600 tabular-nums dark:text-stone-300">
                        (c) {siteContent.meta.buildYear}
                    </span>
                </div>
            </div>
        </footer>
    )
}
