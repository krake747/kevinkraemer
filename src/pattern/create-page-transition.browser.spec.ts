import { createPageTransition } from "@pattern/create-page-transition"
import { createRoot } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"

const navigate = vi.fn<(to: string, options: { replace: boolean; scroll: boolean }) => void>()
const isRouting = vi.fn<() => boolean>(() => false)
const startViewTransition = vi.fn<(callback: () => Promise<void>) => void>((callback) => {
    void callback()
})
const keepPage = (event: Event) => event.preventDefault()

function mount(): () => void {
    return createRoot((dispose) => {
        createPageTransition(navigate, isRouting)

        return dispose
    })
}

function clickLink(markup: string, init: MouseEventInit = {}, guard = false): MouseEvent {
    const host = document.createElement("div")
    host.innerHTML = markup
    document.body.append(host)
    const anchor = host.querySelector("a")
    if (anchor === null) {
        throw new Error("the test markup needs a link")
    }
    if (guard) {
        document.addEventListener("click", keepPage)
    }
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init })
    anchor.dispatchEvent(event)
    document.removeEventListener("click", keepPage)

    return event
}

beforeEach(() => {
    navigate.mockReset()
    isRouting.mockReset().mockReturnValue(false)
    startViewTransition.mockClear()
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: startViewTransition })
})

afterEach(() => {
    document.body.replaceChildren()
    Reflect.deleteProperty(document, "startViewTransition")
    vi.restoreAllMocks()
})

describe("page transition", () => {
    it("crossfades a same-origin link and navigates once", () => {
        const dispose = mount()
        const event = clickLink('<a href="/projects">projects</a>')

        expect(event.defaultPrevented).toBe(true)
        expect(startViewTransition).toHaveBeenCalledOnce()
        expect(navigate).toHaveBeenCalledWith("/projects", { replace: false, scroll: true })
        dispose()
    })

    it("carries replace and noscroll through to the router", () => {
        const dispose = mount()
        clickLink('<a href="/projects" replace noscroll>projects</a>')

        expect(navigate).toHaveBeenCalledWith("/projects", { replace: true, scroll: false })
        dispose()
    })

    it.each([
        ["a modified click", '<a href="/projects">projects</a>', { metaKey: true }],
        ["a middle click", '<a href="/projects">projects</a>', { button: 1 }],
        ["a new tab", '<a href="/projects" target="_blank">projects</a>', {}],
        ["a download", '<a href="/projects" download>projects</a>', {}],
        ["an external rel", '<a href="/projects" rel="external">projects</a>', {}],
        ["link state", '<a href="/projects" state="{&quot;a&quot;:1}">projects</a>', {}],
        ["an off-site link", '<a href="https://example.com/projects">projects</a>', {}],
        ["a hash-only link", '<a href="#main">main</a>', {}],
    ])("leaves %s to the browser", (_name, markup, init) => {
        const dispose = mount()
        clickLink(markup, init, true)

        expect(startViewTransition).not.toHaveBeenCalled()
        expect(navigate).not.toHaveBeenCalled()
        dispose()
    })

    it("lets the router navigate when the browser has no view transitions", () => {
        Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined })
        const dispose = mount()
        clickLink('<a href="/projects">projects</a>', {}, true)

        expect(startViewTransition).not.toHaveBeenCalled()
        expect(navigate).not.toHaveBeenCalled()
        dispose()
    })

    it("lets the router navigate when motion is reduced", () => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
        Object.defineProperty(reducedMotion, "matches", { configurable: true, value: true })
        vi.spyOn(window, "matchMedia").mockReturnValue(reducedMotion)
        const dispose = mount()
        clickLink('<a href="/projects">projects</a>', {}, true)

        expect(startViewTransition).not.toHaveBeenCalled()
        expect(navigate).not.toHaveBeenCalled()
        dispose()
    })
})
