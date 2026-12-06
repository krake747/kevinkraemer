import { applyThemeChange } from "@core/theme"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"

const root = document.documentElement

function stubTransition() {
    let revealDuring: string | undefined
    let transitionsDuring: boolean | undefined
    const stub = vi.fn<(callback: () => void) => { finished: Promise<void> }>((callback) => {
        revealDuring = root.dataset.themeReveal
        transitionsDuring = root.classList.contains("disable-transitions")
        callback()

        return { finished: Promise.resolve() }
    })
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: stub })

    return { stub, during: () => ({ reveal: revealDuring, transitions: transitionsDuring }) }
}

afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition")
    root.classList.remove("disable-transitions")
    delete root.dataset.themeReveal
    root.style.removeProperty("--theme-reveal-x")
    root.style.removeProperty("--theme-reveal-y")
    root.style.removeProperty("--theme-reveal-radius")
    vi.restoreAllMocks()
})

describe("theme change", () => {
    it("reveals the update inside a view transition", async () => {
        const { stub, during } = stubTransition()
        const update = vi.fn<() => void>()

        applyThemeChange(update, true)

        expect(stub).toHaveBeenCalledOnce()
        expect(update).toHaveBeenCalledOnce()
        expect(during()).toEqual({ reveal: expect.any(String), transitions: true })
        await vi.waitFor(() => expect(root.dataset.themeReveal).toBeUndefined())
        expect(root.classList.contains("disable-transitions")).toBe(false)
    })

    it("reveals from the given origin with a corner-covering radius", async () => {
        stubTransition()
        const update = vi.fn<() => void>()
        const x = 100
        const y = 50
        const expected = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

        applyThemeChange(update, true, { x, y })

        expect(root.style.getPropertyValue("--theme-reveal-x")).toBe("100px")
        expect(root.style.getPropertyValue("--theme-reveal-y")).toBe("50px")
        expect(Number.parseFloat(root.style.getPropertyValue("--theme-reveal-radius"))).toBeCloseTo(expected + 2, 5)
        await vi.waitFor(() => expect(root.dataset.themeReveal).toBeUndefined())
        expect(root.style.getPropertyValue("--theme-reveal-x")).toBe("")
        expect(root.style.getPropertyValue("--theme-reveal-y")).toBe("")
        expect(root.style.getPropertyValue("--theme-reveal-radius")).toBe("")
    })

    it("reveals from the viewport center without an origin", async () => {
        stubTransition()
        const update = vi.fn<() => void>()

        applyThemeChange(update, true)

        expect(root.style.getPropertyValue("--theme-reveal-x")).toBe(`${window.innerWidth / 2}px`)
        expect(root.style.getPropertyValue("--theme-reveal-y")).toBe(`${window.innerHeight / 2}px`)
        await vi.waitFor(() => expect(root.dataset.themeReveal).toBeUndefined())
    })

    it("applies the update directly without the API", () => {
        Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined })
        const update = vi.fn<() => void>()

        applyThemeChange(update, true)

        expect(update).toHaveBeenCalledOnce()
        expect(root.dataset.themeReveal).toBeUndefined()
    })

    it("applies the update directly when a reveal is not wanted", () => {
        const { stub } = stubTransition()
        const update = vi.fn<() => void>()

        applyThemeChange(update, false)

        expect(stub).not.toHaveBeenCalled()
        expect(update).toHaveBeenCalledOnce()
        expect(root.dataset.themeReveal).toBeUndefined()
    })
})
