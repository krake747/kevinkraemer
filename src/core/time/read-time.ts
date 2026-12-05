import { userLocale } from "@ui-sdk/core"
import { formatNumber } from "@ui-sdk/core/number"

export function getWordCount(body: string): number {
    const trimmed = body.trim()
    if (trimmed === "") {
        return 0
    }

    return trimmed.split(/\s+/).length
}

export function formatWordCount(body: string): string {
    return formatNumber(getWordCount(body), userLocale())
}

const READ_WORDS_PER_MINUTE = 200

export function formatReadTime(body: string): string {
    const words = getWordCount(body)
    const minutes = Math.ceil(words / READ_WORDS_PER_MINUTE)
    return `${minutes} min read`
}
