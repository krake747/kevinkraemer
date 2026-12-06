import { DsRow } from "@features/ds/row"
import { useShortcutHint } from "@ui-sdk/solid/shortcuts"
import { Kbd, KbdGroup } from "@ui/kbd"

export function DsKbdBody() {
    const shortcutHint = useShortcutHint("mod+k")
    return (
        <DsRow>
            <Kbd>{shortcutHint.text()}</Kbd>
            <KbdGroup>
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
            </KbdGroup>
        </DsRow>
    )
}
