import {
    Command,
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
import { ArrowRightIcon, SearchIcon } from "@ui/icon"

export function DsCommandBody() {
    return (
        <div class="border border-kk-line bg-kk-ground text-start">
            <Command>
                <div class="flex items-center gap-2 border-b border-kk-line px-4 focus-within:border-emerald-600 dark:focus-within:border-emerald-400">
                    <span aria-hidden="true" class="font-mono text-sm text-emerald-800 dark:text-emerald-400">
                        $
                    </span>
                    <CommandInput aria-label="Search parts" placeholder="Type to filter" />
                </div>
                <CommandEmpty>No parts found.</CommandEmpty>
                <CommandList>
                    <CommandGroup>
                        <CommandGroupLabel>Pages</CommandGroupLabel>
                        <CommandItem value="home">
                            <CommandItemIcon>
                                <SearchIcon />
                            </CommandItemIcon>
                            <CommandItemText>Home</CommandItemText>
                        </CommandItem>
                        <CommandItem value="logs">
                            <CommandItemIcon>
                                <SearchIcon />
                            </CommandItemIcon>
                            <CommandItemText>Logs</CommandItemText>
                        </CommandItem>
                    </CommandGroup>
                    <CommandSeparator />
                    <CommandGroup>
                        <CommandGroupLabel>Actions</CommandGroupLabel>
                        <CommandItem value="theme" shortcut="mod+k">
                            <CommandItemIcon>
                                <ArrowRightIcon />
                            </CommandItemIcon>
                            <CommandItemText>Toggle theme</CommandItemText>
                            <CommandShortcut>{(state) => state.text}</CommandShortcut>
                        </CommandItem>
                    </CommandGroup>
                </CommandList>
            </Command>
        </div>
    )
}
