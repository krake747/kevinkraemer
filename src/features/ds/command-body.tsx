import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandList,
} from "@ui/command"

export function DsCommandBody() {
    return (
        <Command>
            <CommandInput aria-label="Search parts" placeholder="Type to filter" />
            <CommandEmpty>No parts found.</CommandEmpty>
            <CommandList>
                <CommandGroup>
                    <CommandGroupLabel>Pages</CommandGroupLabel>
                    <CommandItem value="home">Home</CommandItem>
                    <CommandItem value="logs">Logs</CommandItem>
                </CommandGroup>
            </CommandList>
        </Command>
    )
}
