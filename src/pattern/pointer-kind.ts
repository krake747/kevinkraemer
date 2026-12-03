import { createPointerKind } from "@ui-sdk/core"
import { usePreference } from "@ui-sdk/solid/preferences"

const pointerKind = createPointerKind()

export function useIsCoarsePointer(): () => boolean {
    const pointer = usePreference(pointerKind)
    return () => pointer().pointer === "coarse" || pointer().hover === "none"
}
