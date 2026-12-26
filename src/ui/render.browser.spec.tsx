import { renderAttached } from "@testing/render"
import { renderElement } from "@ui/render"
import { describe, expect, it } from "vite-plus/test"

describe("the render helper", () => {
    it("renders the default tag when no render override is given", () => {
        const view = renderAttached(() =>
            renderElement({ defaultTag: "div", render: () => undefined, props: () => ({ class: "boxed" }) }),
        )
        expect(view.querySelector("div.boxed")).not.toBeNull()
    })

    it("renders the span default without a wrapping fragment", () => {
        const view = renderAttached(() =>
            renderElement({ defaultTag: "span", render: () => undefined, props: () => ({ class: "tagged" }) }),
        )
        expect(view.querySelector("span.tagged")).not.toBeNull()
        expect(view.firstElementChild?.tagName).toBe("SPAN")
    })

    it("forwards props to the render override", () => {
        const view = renderAttached(() =>
            renderElement({
                defaultTag: "div",
                render: () => (props) => <ul {...props} />,
                props: () => ({ class: "listed", "aria-label": "Entries" }),
            }),
        )
        const listed = view.querySelector("ul.listed")
        expect(listed?.getAttribute("aria-label")).toBe("Entries")
    })

    it("forwards extra host props to the render override", () => {
        const view = renderAttached(() =>
            renderElement({
                defaultTag: "div",
                render: () => (props) => <ul {...props} />,
                props: () => ({ class: "listed", "data-index": "3", title: "Rows" }),
            }),
        )
        const listed = view.querySelector("ul.listed")
        expect(listed?.getAttribute("data-index")).toBe("3")
        expect(listed?.getAttribute("title")).toBe("Rows")
    })
})
