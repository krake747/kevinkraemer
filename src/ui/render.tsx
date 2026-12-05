import type { ComponentProps, JSX } from "@solidjs/web"
import { createMemo } from "solid-js"

export type RenderProps = Pick<
    ComponentProps<"div">,
    | "class"
    | "children"
    | "id"
    | "title"
    | "style"
    | "role"
    | "tabindex"
    | "hidden"
    | "lang"
    | "dir"
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "aria-hidden"
    | "aria-expanded"
    | "aria-controls"
    | "aria-current"
> & {
    [key: `data-${string}`]: string | number | boolean | undefined
}

export type WithRender<Props = RenderProps> = {
    render?: (props: Props) => JSX.Element
}

export function renderElement<Props extends { class?: string; children?: JSX.Element }>(options: {
    defaultTag: "div" | "span"
    render: () => ((props: Props) => JSX.Element) | undefined
    props: () => Props
}): JSX.Element {
    const content = createMemo(() => {
        const renderOverride = options.render()
        const resolvedProps = options.props()
        if (renderOverride !== undefined) {
            return renderOverride(resolvedProps)
        }

        return options.defaultTag === "span" ? <span {...resolvedProps} /> : <div {...resolvedProps} />
    })
    return <>{content()}</>
}
