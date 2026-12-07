import { LogFilterEmptyView } from "@features/log/filter-empty"
import { renderToContainer } from "@testing/render"
import { describe, expect, it } from "vite-plus/test"

function mounted(kind: "empty" | "no-match"): HTMLElement {
    return renderToContainer(() => <LogFilterEmptyView state={{ kind }} onClear={() => {}} />)
}

describe("the empty filter state", () => {
    it("offers to clear active filters", () => {
        const view = mounted("no-match")
        expect(view.textContent).toContain("No log entries match")
        expect(view.querySelector("button")).not.toBeNull()
    })

    it("welcomes an empty ledger without a clear action", () => {
        const view = mounted("empty")
        expect(view.textContent).toContain("Coming soon")
        expect(view.querySelector("button")).toBeNull()
    })
})
