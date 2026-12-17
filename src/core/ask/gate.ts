import { type AskPageJudgment } from "@core/ask/ask"
import { ASK_UPSTREAM_RETRY, AskMalformedResponse, AskUpstream } from "@core/ask/errors"
import { tapePrintKey, type TapePrint } from "@core/ask/tape"
import { TypeSafeClient, noul } from "@typesafe-ai/sdk"
import { Result } from "better-result"
import * as v from "valibot"

const pagePrefix = "page_"
const answerabilityKey = "answerable"

const NoulAnswerSchema = v.object({ noul: v.pipe(v.number(), v.minValue(0), v.maxValue(1)) })

const AnswersSchema = v.record(v.string(), v.unknown())

type AskAnswers = v.InferOutput<typeof AnswersSchema>

type GatePage = {
    url: string
    title: string
    description: string
    content: string
}

type GateState = {
    passer_by_question: string
    pages: GatePage[]
}

const MAX_GATE_CONTENT_CHARS = 6000

export function buildGateState(question: string, tapePrints: TapePrint[]): GateState {
    return {
        passer_by_question: question,
        pages: tapePrints.map((page) => {
            return {
                url: tapePrintKey(page),
                title: page.title,
                description: page.description,
                content: page.content.slice(0, MAX_GATE_CONTENT_CHARS),
            }
        }),
    }
}

function relevance(answers: AskAnswers, answerName: string, pagePath: string): Result<number, AskMalformedResponse> {
    const parsed = v.safeParse(NoulAnswerSchema, answers[answerName])
    if (!parsed.success) {
        return Result.err(new AskMalformedResponse({ message: "Missing relevance answer", page: pagePath }))
    }

    return Result.ok(parsed.output.noul)
}

const ResponseSchema = v.object({ answers: AnswersSchema })

export function parseJudgment(
    response: unknown,
    tapePrints: TapePrint[],
): Result<AskPageJudgment, AskMalformedResponse> {
    return Result.gen(function* () {
        const parsedResponse = v.safeParse(ResponseSchema, response)
        if (!parsedResponse.success) {
            return Result.err(new AskMalformedResponse({ message: "Missing ask answers", page: "" }))
        }
        const answerable = v.safeParse(NoulAnswerSchema, parsedResponse.output.answers[answerabilityKey])
        if (!answerable.success) {
            return Result.err(new AskMalformedResponse({ message: "Missing answerability answer", page: "" }))
        }
        const pageRelevance = yield* Result.all(
            tapePrints.map((page, index) =>
                relevance(parsedResponse.output.answers, `${pagePrefix}${index}`, tapePrintKey(page)).map(
                    (probability) => ({
                        page,
                        probability,
                    }),
                ),
            ),
        )

        return Result.ok({ answerability: answerable.output.noul, pageRelevance })
    })
}

export const createJudge =
    (apiKey: string, options?: { baseURL?: string; gatewayToken?: string; compression?: false }) =>
    (
        question: string,
        tapePrints: TapePrint[],
        abortSignal: AbortSignal,
    ): Promise<Result<AskPageJudgment, AskUpstream | AskMalformedResponse>> =>
        Result.gen(async function* () {
            const client = new TypeSafeClient({
                apiKey,
                baseURL: options?.baseURL,
                compression: options?.compression,
                defaultHeaders:
                    options?.gatewayToken === undefined
                        ? undefined
                        : { "cf-aig-authorization": `Bearer ${options.gatewayToken}` },
            })
            const response = yield* Result.await(
                Result.tryPromise(
                    {
                        try: () => {
                            return client.systemOne(
                                {
                                    state: buildGateState(question, tapePrints),
                                    questions: {
                                        [answerabilityKey]: noul(
                                            "Can the passer-by's question be answered from the supplied site content?",
                                            {
                                                true: "The site content states or clearly implies enough information to answer the question.",
                                                false: "The site content does not provide enough information to answer the question.",
                                            },
                                        ),
                                        ...Object.fromEntries(
                                            tapePrints.map((page, index) => [
                                                `${pagePrefix}${index}`,
                                                noul(
                                                    {
                                                        page_url: tapePrintKey(page),
                                                        question:
                                                            "Does the site page with a `url` matching `page_url` contain information that helps answer `passer_by_question`?",
                                                    },
                                                    {
                                                        true: "The page contains specific information that supports an answer to the passer-by's question.",
                                                        false: "The page is unrelated or does not provide information useful for answering the passer-by's question.",
                                                    },
                                                ),
                                            ]),
                                        ),
                                    },
                                },
                                { signal: abortSignal },
                            )
                        },
                        catch: (cause) => new AskUpstream({ message: "Decision gate failed", cause }),
                    },
                    {
                        signal: abortSignal,
                        retry: ASK_UPSTREAM_RETRY,
                    },
                ),
            )
            const judgment = yield* parseJudgment(response, tapePrints)
            return Result.ok(judgment)
        })
