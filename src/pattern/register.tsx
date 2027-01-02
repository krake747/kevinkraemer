import { StackRow, type StackRowSize } from "@pattern/stack"
import type { ComponentProps } from "@solidjs/web"
import { Anchor } from "@ui/anchor"
import { Button } from "@ui/button"
import { cva, cx, type VariantProps } from "@ui/cva.config"
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "@ui/icon"
import { renderElement, type WithRender } from "@ui/render"
import { For, merge, omit, Show, type ParentProps } from "solid-js"

export function RegisterRow(props: ParentProps<{ href: string; class?: string } & WithRender>) {
    return (
        <StackRow render={props.render} interactive class={cx("flex items-center justify-between", props.class)}>
            <a href={props.href} preload="viewport" class="flex min-w-0 flex-1 items-center justify-between gap-4">
                <span class="min-w-0 flex-1">{props.children}</span>
                <span
                    aria-hidden="true"
                    class="hidden shrink-0 items-center text-stone-600 transition-colors group-hover:text-emerald-700 sm:inline-flex dark:text-stone-400 dark:group-hover:text-emerald-400"
                >
                    <ArrowRightIcon class="size-4 transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-1" />
                </span>
            </a>
        </StackRow>
    )
}

export function RegisterRowTitle(props: ComponentProps<"span"> & WithRender) {
    const rest = omit(props, "class", "children", "render")
    const resolved = merge(rest, {
        get class() {
            return cx(
                "block truncate font-mono font-semibold text-stone-900 transition-colors group-hover:text-emerald-800 dark:text-stone-100 dark:group-hover:text-emerald-400",
                props.class,
            )
        },
        get children() {
            return props.children
        },
    })
    return renderElement({ defaultTag: "span", render: () => props.render, props: () => resolved })
}

const registerRowDescription = cva({
    base: "mt-1 block font-sans text-sm/relaxed text-stone-600 dark:text-stone-400",
    variants: {
        lines: {
            1: "line-clamp-1",
            2: "line-clamp-2",
        },
    },
    defaultVariants: {
        lines: 2,
    },
})

export function RegisterRowDescription(props: ComponentProps<"span"> & VariantProps<typeof registerRowDescription>) {
    const rest = omit(props, "class", "children", "lines")
    return (
        <span {...rest} class={cx(registerRowDescription({ lines: props.lines, class: props.class }))}>
            {props.children}
        </span>
    )
}

export function RegisterRowMeta(props: ComponentProps<"span">) {
    const rest = omit(props, "class", "children")
    return (
        <span
            {...rest}
            class={cx(
                "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400",
                props.class,
            )}
        >
            {props.children}
        </span>
    )
}

const railMain = cva({
    base: "flex min-w-0 flex-col",
    variants: {
        spacing: {
            tight: "gap-6",
            loose: "gap-10",
        },
    },
    defaultVariants: {
        spacing: "tight",
    },
})

const railGrid = cva({
    base: "grid gap-8",
    variants: {
        width: {
            narrow: "lg:grid-cols-[minmax(0,1fr)_15rem]",
            wide: "lg:grid-cols-[minmax(0,1fr)_18rem]",
        },
    },
    defaultVariants: {
        width: "narrow",
    },
})

type RegisterWithRailProps = ComponentProps<"div"> & VariantProps<typeof railGrid>

export function RegisterWithRail(props: RegisterWithRailProps) {
    const rest = omit(props, "class", "children", "width")
    return (
        <div {...rest} class={cx(railGrid({ width: props.width, class: props.class }))}>
            {props.children}
        </div>
    )
}

export function RegisterWithRailMain(props: ComponentProps<"div"> & VariantProps<typeof railMain>) {
    const rest = omit(props, "class", "children", "spacing")
    return (
        <div {...rest} class={cx(railMain({ spacing: props.spacing, class: props.class }))}>
            {props.children}
        </div>
    )
}

export function RegisterWithRailRail(props: ParentProps<{ labelledby: string; class?: string }>) {
    return (
        <aside class={cx("hidden lg:block", props.class)} aria-labelledby={props.labelledby}>
            <div class="sticky top-[calc(var(--header-h)+1rem)] flex flex-col gap-4">{props.children}</div>
        </aside>
    )
}

type EmptyRegisterProps = ParentProps<{
    size?: Extract<StackRowSize, "relaxed" | "spacious">
    class?: string
    announce?: "polite" | "assertive"
}>

export function EmptyRegister(props: EmptyRegisterProps) {
    return (
        <StackRow
            size={props.size ?? "relaxed"}
            role={props.announce === "assertive" ? "alert" : undefined}
            aria-live={props.announce}
            class={cx("text-center", props.class)}
        >
            {props.children}
        </StackRow>
    )
}

export function EmptyRegisterTitle(props: ComponentProps<"p">) {
    const rest = omit(props, "class", "children")
    return (
        <p {...rest} class={cx("font-mono text-sm text-stone-700 dark:text-stone-300", props.class)}>
            {props.children}
        </p>
    )
}

export function EmptyRegisterNote(props: ComponentProps<"p">) {
    const rest = omit(props, "class", "children")
    return (
        <p {...rest} class={cx("mt-2 font-mono text-xs text-stone-600 dark:text-stone-400", props.class)}>
            {props.children}
        </p>
    )
}

export function EmptyRegisterAction(props: ComponentProps<"div">) {
    const rest = omit(props, "class", "children")
    return (
        <div {...rest} class={cx("mt-4", props.class)}>
            {props.children}
        </div>
    )
}

export function RegisterFailed(props: ParentProps<{ class?: string }>) {
    return (
        <EmptyRegister size="relaxed" announce="assertive" class={cx(props.class)}>
            {props.children}
        </EmptyRegister>
    )
}

export function RegisterFailedRetry(props: ParentProps<{ onRetry: () => void; class?: string }>) {
    return (
        <EmptyRegisterAction class={cx(props.class)}>
            <Button onClick={() => props.onRetry()}>{props.children}</Button>
        </EmptyRegisterAction>
    )
}

export function ReturnToRegister(props: ParentProps<{ href: string; class?: string }>) {
    return (
        <Anchor
            href={props.href}
            variant="muted"
            size="sm"
            class={cx("hit-area-y-2 inline-flex items-center gap-1.5", props.class)}
        >
            <ChevronLeftIcon class="size-3.5 shrink-0" />
            {props.children}
        </Anchor>
    )
}

type FeaturedRowProps = ParentProps<{
    href: string
    title: string
    meta: ReadonlyArray<string>
    figure?: { value: string; label: string }
    tagline: string
}>

export function FeaturedRow(props: FeaturedRowProps) {
    return (
        <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
            <div class="flex flex-col gap-4 md:w-60 md:shrink-0">
                <div class="flex flex-col gap-2">
                    <Anchor
                        href={props.href}
                        preload="viewport"
                        variant="muted"
                        size="2xl"
                        class="w-fit after:absolute after:inset-0 after:content-[''] group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400"
                    >
                        <span class="inline-block transition-transform duration-150 ease-out-quart group-hover:pointer-fine:translate-x-0.5">
                            {props.title}
                        </span>
                    </Anchor>
                    <p class="flex flex-wrap items-center gap-x-3 font-mono text-xs text-stone-600 tabular-nums dark:text-stone-400">
                        <For each={props.meta}>{(part) => <span>{part}</span>}</For>
                        <span aria-hidden="true" class="inline-block size-2 bg-emerald-500/70" />
                    </p>
                </div>
                <Show when={props.figure}>
                    {(figure) => (
                        <p class="flex flex-col gap-1 font-mono tabular-nums">
                            <span class="text-3xl text-stone-900 dark:text-stone-100">{figure().value}</span>
                            <span class="text-xs text-stone-600 dark:text-stone-400">{figure().label}</span>
                        </p>
                    )}
                </Show>
            </div>
            <div class="flex flex-col gap-4 md:min-w-0 md:flex-1">
                <p class="max-w-prose font-sans text-base/relaxed text-stone-700 dark:text-stone-300">
                    {props.tagline}
                </p>
                {props.children}
            </div>
            <ChevronRightIcon class="pointer-events-none absolute top-11 right-0 size-4 shrink-0 text-stone-500 transition-colors duration-150 ease-out-quart md:static md:self-center dark:text-stone-400 group-hover:pointer-fine:text-emerald-800 dark:group-hover:pointer-fine:text-emerald-400" />
        </li>
    )
}
