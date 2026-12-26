import { render } from "@solidjs/web"
import type { JSX } from "@solidjs/web"
import { onTestFinished } from "vite-plus/test"

export const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

export const settle = async () => {
    for (let round = 0; round < 5; round++) {
        await tick()
    }
}

export function renderToContainer(renderView: () => JSX.Element): HTMLElement {
    const container = document.createElement("div")
    const dispose = render(renderView, container)
    onTestFinished(dispose)

    return container
}

export function renderAttached(renderView: () => JSX.Element): HTMLElement {
    const container = renderToContainer(renderView)
    document.body.appendChild(container)
    onTestFinished(() => {
        container.remove()
    })

    return container
}
