import type { UsesGroup as UsesGroupData, UsesItem } from "@core/content/model"
import { PanelLabel } from "@pattern/panel"
import { Stack, StackRow } from "@pattern/stack"
import { Anchor, type AnchorVariant } from "@ui/anchor"
import { For, Match, Show, Switch, type VoidProps } from "solid-js"

function UsesToolName(props: VoidProps<{ usesItem: UsesItem; variant: Extract<AnchorVariant, "mono" | "muted"> }>) {
    const text = () => (props.usesItem.kind === "text" ? props.usesItem : undefined)
    const link = () => (props.usesItem.kind === "link" ? props.usesItem : undefined)
    return (
        <Switch>
            <Match when={text()}>
                {(usesItem) => (
                    <span class="font-mono text-sm text-stone-900 dark:text-stone-100">{usesItem().name}</span>
                )}
            </Match>
            <Match when={link()}>
                {(usesItem) => (
                    <Anchor
                        href={usesItem().href}
                        variant={props.variant}
                        size="sm"
                        external
                        aria-label={usesItem().ariaLabel}
                        class="hit-area-y-2"
                    >
                        {usesItem().name}
                    </Anchor>
                )}
            </Match>
        </Switch>
    )
}

function UsesRow(props: VoidProps<{ usesItem: UsesItem }>) {
    return (
        <StackRow
            render={(renderProps) => <li {...renderProps} />}
            size="compact"
            class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4"
        >
            <span class="sm:w-56 sm:shrink-0">
                <UsesToolName usesItem={props.usesItem} variant="muted" />
            </span>
            <span class="min-w-0 font-sans text-sm/relaxed text-stone-600 sm:flex-1 dark:text-stone-400">
                {props.usesItem.note}
            </span>
        </StackRow>
    )
}

function UsesRows(props: VoidProps<{ usesItems: UsesItem[] }>) {
    return (
        <Stack render={(renderProps) => <ul {...renderProps} />}>
            <For each={props.usesItems}>{(usesItem) => <UsesRow usesItem={usesItem} />}</For>
        </Stack>
    )
}

function UsesDailyPanel(props: VoidProps<{ usesItems: UsesItem[] }>) {
    return (
        <StackRow size="relaxed">
            <ul class="m-0 grid list-none gap-6 p-0 sm:grid-cols-3">
                <For each={props.usesItems}>
                    {(usesItem) => (
                        <li class="flex flex-col gap-1">
                            <UsesToolName usesItem={usesItem} variant="mono" />
                            <span class="font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                                {usesItem.note}
                            </span>
                        </li>
                    )}
                </For>
            </ul>
        </StackRow>
    )
}

function UsesHardware(props: VoidProps<{ usesItems: UsesItem[] }>) {
    return (
        <StackRow size="relaxed">
            <dl class="m-0 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                <For each={props.usesItems}>
                    {(usesItem) => (
                        <div class="flex flex-col gap-1">
                            <dt class="font-mono text-sm text-stone-900 dark:text-stone-100">{usesItem.name}</dt>
                            <dd class="m-0 font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                                {usesItem.note}
                            </dd>
                        </div>
                    )}
                </For>
            </dl>
        </StackRow>
    )
}

function UsesPlain(props: VoidProps<{ usesItems: UsesItem[] }>) {
    return (
        <dl class="m-0 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <For each={props.usesItems}>
                {(usesItem) => (
                    <div class="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                        <dt class="sm:w-32 sm:shrink-0">
                            <UsesToolName usesItem={usesItem} variant="muted" />
                        </dt>
                        <dd class="m-0 min-w-0 font-sans text-sm/relaxed text-stone-600 sm:flex-1 dark:text-stone-400">
                            {usesItem.note}
                        </dd>
                    </div>
                )}
            </For>
        </dl>
    )
}

export function UsesGroup(props: VoidProps<{ group: UsesGroupData }>) {
    const layout = () => props.group.layout

    return (
        <div>
            <Show when={layout() !== "plain"}>
                <PanelLabel class={props.group.note ? "mb-2" : "mb-4"}>{props.group.label}</PanelLabel>
            </Show>
            <Show when={props.group.note}>
                <p class="mb-4 max-w-prose font-sans text-sm/relaxed text-stone-600 dark:text-stone-400">
                    {props.group.note}
                </p>
            </Show>
            <Switch>
                <Match when={layout() === "daily"}>
                    <UsesDailyPanel usesItems={props.group.items} />
                </Match>
                <Match when={layout() === "hardware"}>
                    <UsesHardware usesItems={props.group.items} />
                </Match>
                <Match when={layout() === "plain"}>
                    <UsesPlain usesItems={props.group.items} />
                </Match>
                <Match when={layout() === "rows"}>
                    <UsesRows usesItems={props.group.items} />
                </Match>
            </Switch>
        </div>
    )
}
