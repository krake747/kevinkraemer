import { buildAboutContent, buildNotePrints, buildTape } from "@core/ask/tape"
import {
    ABOUT_BACKGROUND_BODY,
    ABOUT_BACKGROUND_HEADING,
    ABOUT_OUTSIDE_BODY,
    ABOUT_OUTSIDE_HEADING,
    ABOUT_WORK_BODY,
    ABOUT_WORK_HEADING,
} from "@core/content/about-page"
import type { BackgroundNote } from "@core/content/model"
import { describe, expect, it } from "vite-plus/test"

function makeNote(id: string, overrides: Partial<BackgroundNote> = {}): BackgroundNote {
    return {
        id,
        title: id,
        description: `${id} description`,
        visibility: "ama",
        order: 0,
        tags: [],
        links: [],
        body: `${id} body`,
        html: `<p>${id} body</p>`,
        ...overrides,
    }
}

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

describe("note prints", () => {
    it("turns an ama note into a note print", () => {
        expect(buildNotePrints([makeNote("risk", { title: "Risk habits", description: "Risk notes." })])).toEqual([
            {
                kind: "note",
                id: "risk",
                title: "Risk habits",
                description: "Risk notes.",
                content: "risk body",
            },
        ])
    })

    it("falls back to the description when a note body is empty", () => {
        expect(buildNotePrints([makeNote("risk", { body: "" })])[0]?.content).toBe("risk description")
    })
})

describe("the about page content", () => {
    it("reads the module copy plus the about notes in store order", () => {
        const notes = [makeNote("second", { visibility: "about" }), makeNote("first", { visibility: "about" })]
        expect(buildAboutContent(notes)).toBe(
            [
                `${ABOUT_BACKGROUND_HEADING}\n\n${ABOUT_BACKGROUND_BODY}`,
                `${ABOUT_WORK_HEADING}\n\n${ABOUT_WORK_BODY}`,
                `${ABOUT_OUTSIDE_HEADING}\n\n${ABOUT_OUTSIDE_BODY}`,
                "second\n\nsecond body",
                "first\n\nfirst body",
            ].join("\n\n"),
        )
    })
})
