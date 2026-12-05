import { describe, expect, it } from "vite-plus/test"

import { findEmDashes, findLinePointers } from "./docs.mjs"

describe("docs em dash check", () => {
    it("reports one em dash with line and column", () => {
        expect(findEmDashes("one — two")).toEqual([{ line: 1, column: 5 }])
    })

    it("reports two em dashes on one line", () => {
        expect(findEmDashes("a — b — c")).toEqual([
            { line: 1, column: 3 },
            { line: 1, column: 7 },
        ])
    })

    it("ignores en dashes and hyphens", () => {
        expect(findEmDashes("a – b - c")).toEqual([])
    })

    it("reports empty string as clean", () => {
        expect(findEmDashes("")).toEqual([])
    })
})

describe("docs line pointer check", () => {
    it("reports a path:line pointer with its line", () => {
        expect(findLinePointers("intro\nowned by `src/app.tsx:32`;")).toEqual([{ line: 2, pointer: "src/app.tsx:32" }])
    })

    it("reports a path:start-end range", () => {
        expect(findLinePointers("see src/features/project/metadata.tsx:9-11 here")).toEqual([
            { line: 1, pointer: "src/features/project/metadata.tsx:9-11" },
        ])
    })

    it("accepts a file and exported symbol", () => {
        expect(findLinePointers("`Layout` in `src/app.tsx` owns main; localhost:3000 and 12:30 stay")).toEqual([])
    })
})
