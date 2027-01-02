import type { ComponentProps } from "@solidjs/web"
import {
    Command as BaseCommand,
    CommandEmpty as BaseCommandEmpty,
    CommandGroup as BaseCommandGroup,
    CommandGroupLabel as BaseCommandGroupLabel,
    CommandInput as BaseCommandInput,
    CommandItem as BaseCommandItem,
    CommandItemIcon as BaseCommandItemIcon,
    CommandItemText as BaseCommandItemText,
    CommandList as BaseCommandList,
    CommandSeparator as BaseCommandSeparator,
    CommandShortcut as BaseCommandShortcut,
} from "@ui-sdk/solid/command"
import { cx } from "@ui/cva.config"
import { Dialog, DialogBackdrop, DialogContent, DialogTitle } from "@ui/dialog"
import { searchInputHints } from "@ui/input"
import { merge, omit } from "solid-js"

export function Command(props: ComponentProps<typeof BaseCommand>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommand {...rest} class={cx(props.class)}>
            {props.children}
        </BaseCommand>
    )
}

export function CommandGroup(props: ComponentProps<typeof BaseCommandGroup>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandGroup {...rest} class={cx(props.class)}>
            {props.children}
        </BaseCommandGroup>
    )
}

export function CommandInput(props: ComponentProps<typeof BaseCommandInput>) {
    const rest = omit(props, "class", "children")
    const inputProps = merge(searchInputHints(), rest)

    return (
        <BaseCommandInput
            {...inputProps}
            class={cx(
                "h-12 w-full bg-transparent font-mono text-base outline-none placeholder:text-stone-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 dark:placeholder:text-stone-400",
                props.class,
            )}
        >
            {props.children}
        </BaseCommandInput>
    )
}

export function CommandEmpty(props: ComponentProps<typeof BaseCommandEmpty>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandEmpty {...rest} class={cx("font-mono text-xs", props.class)}>
            {props.children}
        </BaseCommandEmpty>
    )
}

export function CommandList(props: ComponentProps<typeof BaseCommandList>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandList
            {...rest}
            class={cx("kk-scrollbar max-h-100 overflow-y-auto overscroll-contain scroll-fade-y py-2", props.class)}
        >
            {props.children}
        </BaseCommandList>
    )
}

export function CommandGroupLabel(props: ComponentProps<typeof BaseCommandGroupLabel>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandGroupLabel
            {...rest}
            class={cx("px-4 pt-2 pb-1 font-mono text-xs text-stone-600 select-none dark:text-stone-400", props.class)}
        >
            {props.children}
        </BaseCommandGroupLabel>
    )
}

export function CommandItem(props: ComponentProps<typeof BaseCommandItem>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandItem
            {...rest}
            class={cx(
                "hit-area-y-0.5 flex w-full items-center gap-3 px-4 py-2.5 text-start font-mono text-sm text-stone-600 select-none data-highlighted:bg-kk-panel data-highlighted:text-emerald-800 dark:text-stone-300 dark:data-highlighted:text-emerald-400",
                props.class,
            )}
        >
            {props.children}
        </BaseCommandItem>
    )
}

export function CommandItemIcon(props: ComponentProps<typeof BaseCommandItemIcon>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandItemIcon
            {...rest}
            class={cx("flex size-4 shrink-0 items-center justify-center opacity-70 [&_svg]:size-full", props.class)}
        >
            {props.children}
        </BaseCommandItemIcon>
    )
}

export function CommandItemText(props: ComponentProps<typeof BaseCommandItemText>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandItemText {...rest} class={cx("min-w-0 flex-1 truncate", props.class)}>
            {props.children}
        </BaseCommandItemText>
    )
}

export function CommandSeparator(props: ComponentProps<typeof BaseCommandSeparator>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandSeparator {...rest} class={cx("my-2 border-t border-kk-line", props.class)}>
            {props.children}
        </BaseCommandSeparator>
    )
}

export function CommandShortcut(props: ComponentProps<typeof BaseCommandShortcut>) {
    const rest = omit(props, "class", "children")

    return (
        <BaseCommandShortcut
            {...rest}
            class={cx("ml-auto font-mono text-xs tracking-widest text-stone-500 dark:text-stone-500", props.class)}
        >
            {props.children}
        </BaseCommandShortcut>
    )
}

export function CommandInputRow(props: ComponentProps<"div">) {
    const rest = omit(props, "class", "children")

    return (
        <div
            {...rest}
            class={cx(
                "flex items-center gap-2 border-b border-kk-line px-4 focus-within:border-emerald-600 dark:focus-within:border-emerald-400",
                props.class,
            )}
        >
            <span aria-hidden="true" class="font-mono text-sm text-emerald-800 dark:text-emerald-400">
                $
            </span>
            {props.children}
        </div>
    )
}

type CommandDialogProps = ComponentProps<typeof Dialog> & {
    initialFocus?: string
    class?: string
}

export function CommandDialogTitle(props: ComponentProps<typeof DialogTitle>) {
    const rest = omit(props, "class", "children")

    return (
        <DialogTitle {...rest} class={cx("sr-only", props.class)}>
            {props.children}
        </DialogTitle>
    )
}

export function CommandDialog(props: CommandDialogProps) {
    const rest = omit(props, "class", "initialFocus", "children")

    return (
        <Dialog {...rest}>
            <DialogBackdrop />
            <DialogContent align="top" initialFocus={props.initialFocus} class={props.class}>
                {props.children}
            </DialogContent>
        </Dialog>
    )
}
