import { render } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import { onTestFinished } from "vite-plus/test"

export function renderToContainer(renderView: () => JSX.Element): HTMLElement {
    const container = document.createElement("div")
    const dispose = render(renderView, container)
    onTestFinished(dispose)

    return container
}
