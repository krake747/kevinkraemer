import { BLINK_MIN_DELAY, BLINK_MS, FooterPixelAvatar, GLANCE_MIN_DELAY } from "@features/footer/pixel-avatar"
import { renderToContainer } from "@testing/render"
import { flush } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"

const frameSignature = (container: HTMLElement) =>
    [...container.querySelectorAll("span")].map((cell) => cell.className).join("|")

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] })
    vi.spyOn(Math, "random").mockReturnValue(0)
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

describe("the footer pixel avatar", () => {
    it("blinks the idle face after the delay and restores it", () => {
        const view = renderToContainer(() => <FooterPixelAvatar mood="idle" />)
        const before = frameSignature(view)

        vi.advanceTimersByTime(BLINK_MIN_DELAY)
        flush()
        expect(frameSignature(view)).not.toBe(before)

        vi.advanceTimersByTime(BLINK_MS)
        flush()
        expect(frameSignature(view)).toBe(before)
    })

    it("keeps the sleepy face still when the gates are closed", () => {
        const view = renderToContainer(() => <FooterPixelAvatar mood="sleepy" />)
        const before = frameSignature(view)

        vi.advanceTimersByTime(BLINK_MIN_DELAY + GLANCE_MIN_DELAY)
        flush()

        expect(frameSignature(view)).toBe(before)
    })

    it("glances the scan face after the delay", () => {
        const view = renderToContainer(() => <FooterPixelAvatar mood="scan" />)
        const before = frameSignature(view)

        vi.advanceTimersByTime(GLANCE_MIN_DELAY)
        flush()

        expect(frameSignature(view)).not.toBe(before)
    })
})
