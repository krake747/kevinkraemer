import { Stack, StackRow } from "@pattern/stack"
import { Repeat } from "solid-js"

export function SearchSkeleton() {
    return (
        <Stack>
            <Repeat count={3}>
                {() => (
                    <StackRow>
                        <div class="h-4 w-2/3 bg-kk-tint motion-safe:animate-pulse" />
                        <div class="mt-2 h-3 w-full bg-kk-tint/70 motion-safe:animate-pulse" />
                        <div class="mt-1 h-3 w-5/6 bg-kk-tint/60 motion-safe:animate-pulse" />
                    </StackRow>
                )}
            </Repeat>
        </Stack>
    )
}
