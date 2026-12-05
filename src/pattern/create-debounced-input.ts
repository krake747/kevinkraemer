import { debounce } from "@solid-primitives/scheduled"
import { createSignal, onCleanup } from "solid-js"

export function createDebouncedInput(options: {
    commitValue: (inputText: string) => void
    waitMs: number
    sourceValue: () => string
}) {
    const [input, setInput] = createSignal(() => options.sourceValue())
    const commitDebounced = debounce((inputText: string) => options.commitValue(inputText.trim()), options.waitMs)
    const update = (nextValue: string) => {
        setInput(nextValue)
        commitDebounced(nextValue)
    }
    const reset = () => {
        commitDebounced.clear()
        setInput("")
    }

    onCleanup(() => {
        commitDebounced.clear()
    })

    return { input, update, reset }
}
