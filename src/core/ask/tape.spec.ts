import { buildTape } from "@core/ask/tape"
import { describe, expect, it } from "vite-plus/test"

describe("the tape", () => {
    it("attaches resolved content to catalog entries", () => {
        const catalogEntries = [
            { path: "/career", type: "text/html", rel: "related", title: "Career", description: "Career facts" },
            { path: "/logs", type: "text/html", rel: "related", title: "Logs", description: "Writing index" },
        ]
        expect(buildTape((path) => `${path} content`)(catalogEntries)).toEqual([
            { kind: "page", path: "/career", title: "Career", description: "Career facts", content: "/career content" },
            { kind: "page", path: "/logs", title: "Logs", description: "Writing index", content: "/logs content" },
        ])
    })

    it("falls back to the description when a page has no content source", () => {
        const catalogEntries = [
            { path: "/contact", type: "text/html", rel: "related", title: "Contact", description: "Contact channels" },
        ]
        expect(buildTape(() => "")(catalogEntries)).toEqual([
            {
                kind: "page",
                path: "/contact",
                title: "Contact",
                description: "Contact channels",
                content: "Contact channels",
            },
        ])
    })

    it("empty catalog yields empty tape", () => {
        expect(buildTape(() => "unreachable")([])).toEqual([])
    })
})
