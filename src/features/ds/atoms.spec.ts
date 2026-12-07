import { prerenderPaths } from "@core/site/prerender-paths"
import { DS_ATOMS } from "@features/ds/atoms"
import { describe, expect, it } from "vite-plus/test"

describe("the design-system atom pages", () => {
    it("renders every atom", () => {
        expect(DS_ATOMS.length).toBeGreaterThan(0)
        const paths = prerenderPaths({ logs: [], projects: [] })
        for (const atom of DS_ATOMS) {
            expect(paths, `/ds/${atom.id} has no prerender entry`).toContain(`/ds/${atom.id}`)
        }
    })
})
