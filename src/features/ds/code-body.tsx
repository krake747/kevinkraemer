import { DsRow } from "@features/ds/row"
import { useShortcutHint } from "@ui-sdk/solid/shortcuts"
import { InlineCode } from "@ui/inline-code"
import { Kbd } from "@ui/kbd"

export function DsCodeBody() {
    const shortcutHint = useShortcutHint("mod+k")
    return (
        <DsRow>
            <InlineCode>pnpm verify</InlineCode>
            <span class="font-mono text-xs">
                <Kbd>{shortcutHint.text()}</Kbd>
            </span>
        </DsRow>
    )
}
