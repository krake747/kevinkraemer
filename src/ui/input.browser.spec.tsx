import { renderToContainer } from "@testing/render"
import { Input } from "@ui/input"
import { describe, expect, it } from "vite-plus/test"

function renderedInput(element: HTMLElement): HTMLInputElement | null {
    const input = element.querySelector("input")
    return input instanceof HTMLInputElement ? input : null
}

function attributes(element: HTMLElement) {
    const input = renderedInput(element)
    return {
        autocomplete: input?.getAttribute("autocomplete") ?? null,
        autocapitalize: input?.getAttribute("autocapitalize") ?? null,
        spellcheck: input?.getAttribute("spellcheck") ?? null,
        enterkeyhint: input?.getAttribute("enterkeyhint") ?? null,
        inputmode: input?.getAttribute("inputmode") ?? null,
    }
}

describe("the input primitive", () => {
    it("applies the search hints to search inputs", () => {
        const view = renderToContainer(() => <Input type="search" aria-label="Search" />)

        expect(attributes(view)).toEqual({
            autocomplete: "off",
            autocapitalize: "none",
            spellcheck: null,
            enterkeyhint: "search",
            inputmode: "search",
        })
    })

    it("leaves other input types without search hints", () => {
        const view = renderToContainer(() => <Input aria-label="Filter" />)

        expect(attributes(view)).toEqual({
            autocomplete: null,
            autocapitalize: null,
            spellcheck: null,
            enterkeyhint: null,
            inputmode: null,
        })
    })

    it("lets caller attributes override the search hints", () => {
        const view = renderToContainer(() => (
            <Input
                type="search"
                aria-label="Search"
                autocomplete="on"
                autocapitalize="words"
                spellcheck={true}
                enterkeyhint="go"
                inputmode="text"
            />
        ))

        expect(attributes(view)).toEqual({
            autocomplete: "on",
            autocapitalize: "words",
            spellcheck: "",
            enterkeyhint: "go",
            inputmode: "text",
        })
        expect(renderedInput(view)?.spellcheck).toBe(true)
    })

    it("lets a caller remove a default hint", () => {
        const view = renderToContainer(() => <Input type="search" aria-label="Search" inputmode={undefined} />)

        expect(attributes(view).inputmode).toBeNull()
        expect(attributes(view).autocomplete).toBe("off")
    })
})
