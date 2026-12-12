import { getCurrentPageLabel, isActiveFor, isCareerPath, isHomePath, isLogsPath, TOP_NAV } from "@core/site/navigation"
import { describe, expect, it } from "vite-plus/test"

describe("the home path", () => {
    it.each([
        ["/", true],
        ["", true],
        ["/career", false],
        ["/logs", false],
        ["/about", false],
    ] as const)("isHomePath(%s) -> %s", (path, expected) => {
        expect(isHomePath(path)).toBe(expected)
    })
})

describe("the career path", () => {
    it.each([
        ["/career", true],
        ["/career/", true],
        ["/career#experience", true],
        ["/career/foo", true],
        ["/", false],
        ["/careers", false],
        ["/about", false],
    ] as const)("isCareerPath(%s) -> %s", (path, expected) => {
        expect(isCareerPath(path)).toBe(expected)
    })
})

describe("the logs path", () => {
    it.each([
        ["/logs", true],
        ["/logs/", true],
        ["/logs/post", true],
        ["/logistics", false],
        ["/", false],
    ] as const)("isLogsPath(%s) -> %s", (path, expected) => {
        expect(isLogsPath(path)).toBe(expected)
    })
})

describe("navigation", () => {
    it("labels the home path", () => {
        expect(getCurrentPageLabel("/")).toBe("~/portfolio")
    })

    it("labels the career path with or without trailing slash", () => {
        expect(getCurrentPageLabel("/career")).toBe("~/career")
        expect(getCurrentPageLabel("/career/")).toBe("~/career")
    })

    it("falls back to the root label for any other path", () => {
        expect(getCurrentPageLabel("/logs/some-post")).toBe("~/")
        expect(getCurrentPageLabel("/search")).toBe("~/")
        expect(getCurrentPageLabel("")).toBe("~/portfolio")
    })

    it("marks exactly one route active", () => {
        for (const [pathname, expected] of [
            ["/", "~/portfolio"],
            ["/career", "~/career"],
            ["/logs/post", "~/logs"],
        ] as const) {
            const active = TOP_NAV.filter((def) => isActiveFor(def, pathname))
            expect(active).toHaveLength(1)
            expect(active[0]?.label).toBe(expected)
        }
    })
})
