import { DsRow } from "@features/ds/row"
import { Button } from "@ui/button"
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandItemIcon,
    CommandItemText,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@ui/command"
import { ArrowRightIcon, MailIcon, SunMoonIcon } from "@ui/icon"
import { Kbd } from "@ui/kbd"
import { Show, createSignal, type ParentProps } from "solid-js"

function ShowcaseRow(props: ParentProps<{ value: string }>) {
    return (
        <CommandItem value={props.value}>
            <CommandItemText>{props.children}</CommandItemText>
            <ArrowRightIcon class="size-3.5 shrink-0 opacity-0 in-data-highlighted:opacity-100" />
        </CommandItem>
    )
}

export function DsCommandBody() {
    const [open, setOpen] = createSignal(false)

    return (
        <DsRow>
            <Button variant="primary" onClick={() => setOpen(true)}>
                Open palette
            </Button>
            <Show when={open()}>
                <CommandDialog open={open()} onOpenChange={setOpen} title="Parts palette">
                    <Command onAction={() => setOpen(false)}>
                        <div class="flex items-center gap-2 border-b border-kk-line px-4 focus-within:border-emerald-600 dark:focus-within:border-emerald-400">
                            <span aria-hidden="true" class="font-mono text-sm text-emerald-800 dark:text-emerald-400">
                                $
                            </span>
                            <CommandInput aria-label="Search parts" placeholder="Type to filter" />
                        </div>
                        <CommandEmpty>No parts found.</CommandEmpty>
                        <CommandList>
                            <CommandGroup>
                                <CommandGroupLabel>$ ls pages/</CommandGroupLabel>
                                <ShowcaseRow value="portfolio">~/portfolio</ShowcaseRow>
                                <ShowcaseRow value="projects">~/projects</ShowcaseRow>
                                <ShowcaseRow value="cv">~/cv</ShowcaseRow>
                            </CommandGroup>
                            <CommandSeparator />
                            <CommandGroup>
                                <CommandGroupLabel>$ alias</CommandGroupLabel>
                                <CommandItem value="theme" shortcut="mod+t">
                                    <CommandItemIcon>
                                        <SunMoonIcon />
                                    </CommandItemIcon>
                                    <CommandItemText>Toggle theme</CommandItemText>
                                    <CommandShortcut>{(state) => state.text}</CommandShortcut>
                                </CommandItem>
                                <CommandItem value="email">
                                    <CommandItemIcon>
                                        <MailIcon />
                                    </CommandItemIcon>
                                    <CommandItemText>Copy email</CommandItemText>
                                    <ArrowRightIcon class="size-3.5 shrink-0 opacity-0 in-data-highlighted:opacity-100" />
                                </CommandItem>
                            </CommandGroup>
                        </CommandList>
                        <div class="flex items-center gap-3 border-t border-stone-200 px-4 py-2 font-mono text-xs text-stone-600 dark:border-kk-line dark:text-stone-400">
                            <span class="flex items-center gap-1">
                                <Kbd>↑↓</Kbd>
                                navigate
                            </span>
                            <span class="flex items-center gap-1">
                                <Kbd>↵</Kbd>
                                select
                            </span>
                            <span class="ml-auto flex items-center gap-1">
                                <Kbd>Esc</Kbd>
                                close
                            </span>
                        </div>
                    </Command>
                </CommandDialog>
            </Show>
        </DsRow>
    )
}
