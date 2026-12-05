import { prefersReducedMotionNow } from "@pattern/create-prefers-reduced-motion"
import { onCleanup } from "solid-js"

const TRANSITION_TIMEOUT_MS = 1500
const ROUTING_POLL_MS = 16

type LinkNavigation = {
    replace: boolean
    scroll: boolean
    to: string
}

type RouterNavigate = (to: string, options: { replace: boolean; scroll: boolean }) => void

function isPlainClick(event: MouseEvent): boolean {
    return !(
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey
    )
}

function anchorFromEvent(event: MouseEvent): HTMLAnchorElement | undefined {
    return event.composedPath().find((target): target is HTMLAnchorElement => target instanceof HTMLAnchorElement)
}

function isRouterLink(anchor: HTMLAnchorElement): boolean {
    if (anchor.target !== "" || anchor.hasAttribute("download") || anchor.hasAttribute("state")) {
        return false
    }

    return !(anchor.getAttribute("rel") ?? "").split(/\s+/).includes("external")
}

function routeTarget(anchor: HTMLAnchorElement): URL | null {
    const url = new URL(anchor.href, document.baseURI)
    if (url.origin !== window.location.origin) {
        return null
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        return null
    }
    if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return null
    }

    return url
}

function linkFromEvent(event: MouseEvent): LinkNavigation | null {
    if (!isPlainClick(event)) {
        return null
    }
    const anchor = anchorFromEvent(event)
    if (anchor === undefined || !isRouterLink(anchor)) {
        return null
    }
    const url = routeTarget(anchor)
    if (url === null) {
        return null
    }

    return {
        replace: anchor.hasAttribute("replace"),
        scroll: !anchor.hasAttribute("noscroll"),
        to: url.pathname + url.search + url.hash,
    }
}

function canTransition(reducedMotion: boolean): boolean {
    return typeof document.startViewTransition === "function" && !reducedMotion
}

export function createPageTransition(navigate: RouterNavigate, isRouting: () => boolean) {
    let timer: ReturnType<typeof setTimeout> | undefined

    const wait = (ms: number) =>
        new Promise<void>((resolve) => {
            timer = setTimeout(resolve, ms)
        })

    const settle = async () => {
        const deadline = performance.now() + TRANSITION_TIMEOUT_MS
        await wait(0)
        while (isRouting() && performance.now() < deadline) {
            await wait(ROUTING_POLL_MS)
        }
    }

    const onClick = (event: MouseEvent) => {
        const link = linkFromEvent(event)
        if (link === null || !canTransition(prefersReducedMotionNow())) {
            return
        }
        event.preventDefault()
        const options = { replace: link.replace, scroll: link.scroll }
        const run = () => navigate(link.to, options)
        try {
            document.startViewTransition(async () => {
                run()
                await settle()
            })
        } catch {
            run()
        }
    }

    document.addEventListener("click", onClick, true)

    onCleanup(() => {
        clearTimeout(timer)
        document.removeEventListener("click", onClick, true)
    })
}
