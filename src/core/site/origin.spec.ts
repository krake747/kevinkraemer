import { originFor } from "@core/site/origin"
import { describe, expect, it } from "vite-plus/test"

describe("origin trimming", () => {
    it("drops one trailing slash", () => {
        expect(originFor("https://www.kevinkraemer.com/")).toBe("https://www.kevinkraemer.com")
    })

    it("drops repeated trailing slashes", () => {
        expect(originFor("https://www.kevinkraemer.com///")).toBe("https://www.kevinkraemer.com")
    })

    it("keeps an origin without a trailing slash", () => {
        expect(originFor("https://www.kevinkraemer.com")).toBe("https://www.kevinkraemer.com")
    })
})
