import type { LabBlock, LabInline } from "@core/lab/article-content"
import { Anchor } from "@ui/anchor"
import { For, Match, Switch } from "solid-js"

function subOf(part: LabInline): { sub: string } | undefined {
    if (typeof part !== "string" && "sub" in part) {
        return part
    }

    return undefined
}

function linkOf(part: LabInline): { link: string; text: string } | undefined {
    if (typeof part !== "string" && "link" in part) {
        return part
    }

    return undefined
}

function plainOf(part: LabInline): string {
    if (typeof part === "string") {
        return part
    }

    return ""
}

export function LabArticleText(props: { block: LabBlock }) {
    return (
        <For each={props.block.parts}>
            {(part) => (
                <Switch fallback={plainOf(part)}>
                    <Match when={subOf(part)}>{(sub) => <sub>{sub().sub}</sub>}</Match>
                    <Match when={linkOf(part)}>{(link) => <Anchor href={link().link}>{link().text}</Anchor>}</Match>
                </Switch>
            )}
        </For>
    )
}
