import { CodeBlock, CodeBlockContent, CodeBlockTitle } from "@pattern/code-block"
import type { JSX } from "@solidjs/web"
import { renderToContainer } from "@testing/render"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"

const writeText = vi.fn<(text: string) => Promise<void>>()

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

const attached: HTMLElement[] = []

afterEach(() => {
    for (const node of attached.splice(0)) {
        node.remove()
    }
    vi.useRealTimers()
    Reflect.deleteProperty(navigator, "clipboard")
    document.body.replaceChildren()
})

beforeEach(() => {
    writeText.mockReset()
    writeText.mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } })
})

function renderAttached(renderView: () => JSX.Element) {
    const view = renderToContainer(renderView)
    document.body.appendChild(view)
    attached.push(view)

    return view
}

describe("the code block", () => {
    it("renders the snippet without chrome beyond the copy action", async () => {
        const view = renderAttached(() => (
            <CodeBlock>
                <CodeBlockContent>{"curl https://kevinkraemer/llms.txt"}</CodeBlockContent>
            </CodeBlock>
        ))
        await tick()

        expect(view.querySelector("pre")).not.toBeNull()
        expect(view.querySelector("pre")?.textContent).toContain("curl https://kevinkraemer/llms.txt")
        expect(view.querySelector('[aria-label="Copy code snippet"]')).not.toBeNull()
        expect(view.textContent).not.toContain("1")
    })

    it("renders a header naming the block when given a title", async () => {
        const view = renderAttached(() => (
            <CodeBlock>
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{"pnpm verify"}</CodeBlockContent>
            </CodeBlock>
        ))
        await tick()

        expect(view.textContent).toContain("terminal")
        expect(view.querySelector("pre")?.getAttribute("dir")).toBe("ltr")
        expect(view.querySelector("pre")?.tabIndex).toBe(0)
    })

    it("numbers each line while copying the raw text", async () => {
        const view = renderAttached(() => (
            <CodeBlock>
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent lineNumbers>{"pnpm fmt\npnpm lint"}</CodeBlockContent>
            </CodeBlock>
        ))
        await tick()

        const numbers = [...view.querySelectorAll('[aria-hidden="true"]')].map((node) => node.textContent)
        expect(numbers).toContain("1")
        expect(numbers).toContain("2")

        view.querySelector('[aria-label="Copy code snippet"]')?.dispatchEvent(
            new MouseEvent("click", { bubbles: true }),
        )
        await tick()

        expect(writeText).toHaveBeenCalledWith("pnpm fmt\npnpm lint")
    })

    it("marks the copy action copied after copying", async () => {
        const view = renderAttached(() => (
            <CodeBlock>
                <CodeBlockContent>{"pnpm verify"}</CodeBlockContent>
            </CodeBlock>
        ))
        await tick()

        const copy = view.querySelector('[aria-label="Copy code snippet"]')
        expect(copy?.textContent).toBe("copy")

        copy?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
        await tick()

        expect(writeText).toHaveBeenCalledWith("pnpm verify")
        expect(copy?.textContent).toBe("copied")
    })

    it("toggles wrapping from its wrap control", async () => {
        const view = renderAttached(() => (
            <CodeBlock>
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{"pnpm verify"}</CodeBlockContent>
            </CodeBlock>
        ))
        await tick()

        const wrap = view.querySelector('[aria-label="Wrap lines"]')
        expect(wrap?.getAttribute("aria-pressed")).toBe("false")

        wrap?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
        await tick()

        expect(wrap?.getAttribute("aria-pressed")).toBe("true")
    })
})
