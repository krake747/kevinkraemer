import { type AskMalformedResponse, AskUnsupported, type AskUpstream, type AskError } from "@core/ask/errors"
import { toAskSource, type AskSource, type TapePrint } from "@core/ask/tape"
import { isNonEmpty, type NonEmpty } from "@core/non-empty"
import { Result } from "better-result"

export type AskPageJudgment = {
    answerability: number
    pageRelevance: { page: TapePrint; probability: number }[]
}

export type AskAnswer = {
    sources: AskSource[]
    summary?: string
}

const askSupportFloor = 0.85

export const askSourceExclusions: readonly string[] = ["/"]

type RankedSelection = { kind: "supported"; sources: NonEmpty<TapePrint> } | { kind: "unsupported" }

const notExcluded =
    (excludedPaths: readonly string[]) =>
    ({ page }: AskPageJudgment["pageRelevance"][number]) => {
        if (page.kind === "note") {
            return true
        }

        return !excludedPaths.includes(page.path)
    }

const isRelevant = ({ probability }: AskPageJudgment["pageRelevance"][number]): boolean => {
    return probability > askSupportFloor
}

const byScoreDesc = (
    candidateA: AskPageJudgment["pageRelevance"][number],
    candidateB: AskPageJudgment["pageRelevance"][number],
): number => {
    return candidateB.probability - candidateA.probability
}

const selectPage = ({ page }: AskPageJudgment["pageRelevance"][number]): TapePrint => page

export function rankSources(
    judgment: AskPageJudgment,
    shouldSummarize: boolean,
    excludedPaths: readonly string[] = askSourceExclusions,
): RankedSelection {
    const ranked = judgment.pageRelevance.filter(notExcluded(excludedPaths)).filter(isRelevant).toSorted(byScoreDesc)
    const sources = ranked.map(selectPage)
    if (!isNonEmpty(sources) || (shouldSummarize && judgment.answerability <= askSupportFloor)) {
        return { kind: "unsupported" }
    }

    return { kind: "supported", sources }
}

export type AskDependencies = {
    judge: (
        question: string,
        tapePrints: TapePrint[],
        abortSignal: AbortSignal,
    ) => Promise<Result<AskPageJudgment, AskUpstream | AskMalformedResponse>>
    answer: (
        question: string,
        tapePrints: TapePrint[],
        abortSignal: AbortSignal,
    ) => Promise<Result<string, AskUpstream>>
}

function selectSources(judgment: AskPageJudgment, shouldSummarize: boolean): Result<TapePrint[], AskUnsupported> {
    const selection = rankSources(judgment, shouldSummarize)
    if (selection.kind === "unsupported") {
        return Result.err(new AskUnsupported({ message: "Nothing published here answers that" }))
    }

    return Result.ok(selection.sources)
}

export const runAsk =
    (dependencies: AskDependencies) =>
    (
        question: string,
        shouldSummarize: boolean,
        tapePrints: TapePrint[],
        abortSignal: AbortSignal,
    ): Promise<Result<AskAnswer, AskError>> =>
        Result.gen(async function* () {
            const judgment = yield* Result.await(dependencies.judge(question, tapePrints, abortSignal))
            const sources = yield* selectSources(judgment, shouldSummarize)
            if (!shouldSummarize) {
                return Result.ok({ sources: sources.map(toAskSource) })
            }
            const summary = yield* Result.await(dependencies.answer(question, sources, abortSignal))

            return Result.ok({ sources: sources.map(toAskSource), summary })
        })
