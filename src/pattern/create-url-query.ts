import { createDebouncedInput } from "@pattern/create-debounced-input"
import { useSearchParams } from "@solidjs/router"
import { createSignal, onSettled } from "solid-js"

type UrlParams = Record<string, string | string[] | undefined>

type ClearParams = Record<string, undefined>

type UrlQueryOptions = {
    waitMs: number
}

const QUERY_PARAM = "q"

function firstParamValue(rawValue: string | string[] | undefined): string | undefined {
    if (Array.isArray(rawValue)) {
        return rawValue[0]
    }

    return rawValue
}

export function createUrlQuery({ waitMs }: UrlQueryOptions) {
    const [searchParams, setSearchParams] = useSearchParams<UrlParams>()
    const [isHydrated, setHydrated] = createSignal(false)

    onSettled(() => {
        setHydrated(true)
    })

    const committed = (): string | undefined => (isHydrated() ? firstParamValue(searchParams[QUERY_PARAM]) : undefined)
    const { input, update, reset } = createDebouncedInput({
        commitValue: (inputText) => {
            const nextParams: UrlParams = { [QUERY_PARAM]: inputText.length > 0 ? inputText : undefined }
            setSearchParams(nextParams, { replace: true })
        },
        waitMs,
        sourceValue: () => committed() ?? "",
    })
    const clear = (additionalParams: ClearParams = {}) => {
        reset()
        const nextParams: UrlParams = { [QUERY_PARAM]: undefined, ...additionalParams }
        setSearchParams(nextParams, { replace: true })
    }

    return { input, query: committed, update, clear }
}
