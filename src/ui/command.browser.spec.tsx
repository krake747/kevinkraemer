import { renderAttached, settle, tick } from "@testing/render"
import { createAgent } from "@ui-sdk/solid/agent"
import {
    Command,
    CommandDialog,
    CommandDialogTitle,
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandInputRow,
    CommandItem,
    CommandItemIcon,
    CommandItemText,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@ui/command"
import { SearchIcon } from "@ui/icon"
import { describe, expect, it } from "vite-plus/test"

const agent = createAgent()

function SearchFrame(props: { onAction?: (commandValue: string) => void }) {
    return (
        <Command onAction={props.onAction}>
            <CommandInput aria-label="Search actions" />
            <CommandEmpty>No actions found.</CommandEmpty>
            <CommandList>
                <CommandItem value="new-file">New file</CommandItem>
                <CommandItem value="billing">Billing</CommandItem>
            </CommandList>
        </Command>
    )
}

function search(view: HTMLElement, text: string) {
    const input = view.querySelector("input")
    if (input) {
        input.value = text
        input.dispatchEvent(new Event("input", { bubbles: true }))
    }

    return input
}

function itemByText(view: HTMLElement, text: string) {
    return [...view.querySelectorAll('[data-slot="command-item"]')].find(
        (element): element is HTMLElement => element instanceof HTMLElement && element.textContent === text,
    )
}

describe("the command frame", () => {
    it("filters the list as the search text changes", async () => {
        const view = renderAttached(() => <SearchFrame />)
        await tick()

        search(view, "bil")
        await tick()

        expect(itemByText(view, "Billing")?.hidden).toBe(false)
        expect(itemByText(view, "New file")?.hidden).toBe(true)
    })

    it("runs the highlighted command on Enter", async () => {
        const ran: string[] = []
        const view = renderAttached(() => <SearchFrame onAction={(commandValue) => ran.push(commandValue)} />)
        await tick()

        const input = search(view, "bil")
        await tick()
        input?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }))
        await tick()

        expect(ran).toEqual(["billing"])
    })

    it("shows the empty message when nothing matches", async () => {
        const view = renderAttached(() => <SearchFrame />)
        await tick()

        search(view, "zzz")
        await tick()

        expect(view.textContent).toContain("No actions found.")
        expect(itemByText(view, "Billing")?.hidden).toBe(true)
        expect(itemByText(view, "New file")?.hidden).toBe(true)
    })

    it("lets an agent find a command by name and run it", async () => {
        const ran: string[] = []
        renderAttached(() => <SearchFrame onAction={(commandValue) => ran.push(commandValue)} />)
        await tick()
        const entry = agent
            .snapshot()
            .filter((next) => !next.offPage)
            .find((next) => next.label === "Search actions")
        const value = entry?.items?.find((item) => item.label === "Billing")?.value
        expect(value).toBe("billing")

        const result = await agent.act({ steps: [{ ref: "Search actions", action: "run", args: [value] }] })

        expect(result.error?.message).toBeUndefined()
        expect(result.ok).toBe(true)
        expect(ran).toEqual(["billing"])
    })
})

function GroupedFrame(props: { onAction?: (commandValue: string) => void }) {
    return (
        <Command onAction={props.onAction}>
            <CommandInput aria-label="Search actions" />
            <CommandEmpty>No actions found.</CommandEmpty>
            <CommandList>
                <CommandGroup>
                    <CommandGroupLabel>Pages</CommandGroupLabel>
                    <CommandItem value="home">
                        <CommandItemText>Home</CommandItemText>
                    </CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup>
                    <CommandGroupLabel>Actions</CommandGroupLabel>
                    <CommandItem value="billing" shortcut="mod+b">
                        <CommandItemIcon>
                            <SearchIcon />
                        </CommandItemIcon>
                        <CommandItemText>Billing</CommandItemText>
                        <CommandShortcut>{(state) => state.text}</CommandShortcut>
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </Command>
    )
}

describe("the command groups", () => {
    it("hides the separator when filtering empties one side", async () => {
        const view = renderAttached(() => <GroupedFrame />)
        await settle()

        const separator = () => view.querySelector('[data-slot="command-separator"]')
        const isHidden = () => {
            const element = separator()
            return element instanceof HTMLElement && element.hidden
        }
        expect(separator()).not.toBeNull()
        expect(isHidden()).toBe(false)

        search(view, "bil")
        await tick()

        expect(isHidden()).toBe(true)
    })

    it("shows the shortcut keys for a command", async () => {
        const view = renderAttached(() => <GroupedFrame />)
        await tick()

        const shortcut = view.querySelector('[data-slot="command-shortcut"]')
        expect(shortcut?.textContent?.length).toBeGreaterThan(0)
    })

    it("runs a hidden command from its shortcut", async () => {
        const ran: string[] = []
        const view = renderAttached(() => <GroupedFrame onAction={(commandValue) => ran.push(commandValue)} />)
        await tick()

        search(view, "zzz")
        await tick()
        const items = [...view.querySelectorAll('[data-slot="command-item"]')]
        expect(items.length).toBe(2)
        expect(items.every((element) => element instanceof HTMLElement && element.hidden)).toBe(true)

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "b", ctrlKey: true, bubbles: true }))
        await tick()

        expect(ran).toEqual(["billing"])
    })
})

describe("the command input row", () => {
    it("renders the dollar prompt around the input", async () => {
        const view = renderAttached(() => (
            <Command>
                <CommandInputRow>
                    <CommandInput aria-label="Search actions" />
                </CommandInputRow>
                <CommandEmpty>No actions found.</CommandEmpty>
                <CommandList>
                    <CommandItem value="billing">Billing</CommandItem>
                </CommandList>
            </Command>
        ))
        await tick()

        const prompt = view.querySelector('span[aria-hidden="true"]')
        expect(prompt?.textContent).toBe("$")
        expect(view.querySelector("input")?.getAttribute("aria-label")).toBe("Search actions")
    })

    it("applies the search hints and lets caller attributes override them", async () => {
        const defaults = renderAttached(() => (
            <Command>
                <CommandInput aria-label="Search actions" />
                <CommandList>
                    <CommandItem value="billing">Billing</CommandItem>
                </CommandList>
            </Command>
        ))
        const overridden = renderAttached(() => (
            <Command>
                <CommandInput aria-label="Search actions" autocomplete="on" spellcheck={true} enterkeyhint="go" />
                <CommandList>
                    <CommandItem value="billing">Billing</CommandItem>
                </CommandList>
            </Command>
        ))
        await tick()

        const defaultInput = defaults.querySelector("input")
        expect(defaultInput?.getAttribute("autocomplete")).toBe("off")
        expect(defaultInput?.getAttribute("autocapitalize")).toBe("none")
        expect(defaultInput?.getAttribute("spellcheck")).toBeNull()
        expect(defaultInput?.getAttribute("enterkeyhint")).toBe("search")
        expect(defaultInput?.getAttribute("inputmode")).toBe("search")
        const overriddenInput = overridden.querySelector("input")
        expect(overriddenInput?.getAttribute("autocomplete")).toBe("on")
        expect(overriddenInput?.getAttribute("autocapitalize")).toBe("none")
        expect(overriddenInput?.getAttribute("spellcheck")).toBe("")
        expect(overriddenInput instanceof HTMLInputElement ? overriddenInput.spellcheck : null).toBe(true)
        expect(overriddenInput?.getAttribute("enterkeyhint")).toBe("go")
        expect(overriddenInput?.getAttribute("inputmode")).toBe("search")
    })
})

describe("the command dialog", () => {
    it("keeps the accessible name from its title child", async () => {
        renderAttached(() => (
            <CommandDialog open onOpenChange={() => {}}>
                <CommandDialogTitle>Command palette</CommandDialogTitle>
                <Command>
                    <CommandInputRow>
                        <CommandInput aria-label="Search actions" />
                    </CommandInputRow>
                </Command>
            </CommandDialog>
        ))
        await tick()

        const content = document.querySelector('[data-slot="dialog-content"]')
        expect(content).not.toBeNull()
        expect(content?.querySelector('[data-slot="dialog-title"]')?.textContent).toBe("Command palette")
    })
})
