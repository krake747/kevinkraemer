import { applyThemeChange } from "@core/theme"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"

const root = document.documentElement

function stubTransition() {
    let scanDuring: string | undefined
    let transitionsDuring: boolean | undefined
    const stub = vi.fn<(callback: () => void) => { finished: Promise<void> }>((callback) => {
        scanDuring = root.dataset.themeScan
        transitionsDuring = root.classList.contains("disable-transitions")
        callback()

        return { finished: Promise.resolve() }
    })
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: stub })

    return { stub, during: () => ({ scan: scanDuring, transitions: transitionsDuring }) }
}

afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition")
    root.classList.remove("disable-transitions")
    delete root.dataset.themeScan
    vi.restoreAllMocks()
})

describe("theme change", () => {
    it("scans the update inside a view transition", async () => {
        const { stub, during } = stubTransition()
        const update = vi.fn<() => void>()

        applyThemeChange(update, true)

        expect(stub).toHaveBeenCalledOnce()
        expect(update).toHaveBeenCalledOnce()
        expect(during()).toEqual({ scan: expect.any(String), transitions: true })
        await vi.waitFor(() => expect(root.dataset.themeScan).toBeUndefined())
        expect(root.classList.contains("disable-transitions")).toBe(false)
    })

    it("applies the update directly without the API", () => {
        Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined })
        const update = vi.fn<() => void>()

        applyThemeChange(update, true)

        expect(update).toHaveBeenCalledOnce()
        expect(root.dataset.themeScan).toBeUndefined()
    })

    it("applies the update directly when a scan is not wanted", () => {
        const { stub } = stubTransition()
        const update = vi.fn<() => void>()

        applyThemeChange(update, false)

        expect(stub).not.toHaveBeenCalled()
        expect(update).toHaveBeenCalledOnce()
        expect(root.dataset.themeScan).toBeUndefined()
    })
})
