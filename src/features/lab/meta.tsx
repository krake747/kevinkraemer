import { RecordRow, RecordRowLabel } from "@pattern/record"
import { Stack } from "@pattern/stack"
import { Anchor } from "@ui/anchor"

export function LabMeta() {
    return (
        <Stack render={(renderProps) => <dl {...renderProps} />} aria-label="Lab metadata">
            <RecordRow width="xs">
                <RecordRowLabel>status</RecordRowLabel>
                <dd class="font-mono text-sm text-stone-600 tabular-nums dark:text-stone-400">live · estimation</dd>
            </RecordRow>
            <RecordRow width="xs">
                <RecordRowLabel>reading</RecordRowLabel>
                <dd class="font-mono text-sm text-stone-600 tabular-nums dark:text-stone-400">about 5 min</dd>
            </RecordRow>
            <RecordRow width="xs">
                <RecordRowLabel>reference</RecordRowLabel>
                <dd>
                    <Anchor
                        href="https://doi.org/10.2307/1914185"
                        variant="muted"
                        size="sm"
                        external
                        class="hit-area-y-2"
                    >
                        Kahneman and Tversky 1979
                    </Anchor>
                </dd>
            </RecordRow>
            <RecordRow width="xs">
                <RecordRowLabel>curves</RecordRowLabel>
                <dd class="font-mono text-sm text-stone-600 tabular-nums dark:text-stone-400">yours · 1992 medians</dd>
            </RecordRow>
        </Stack>
    )
}
