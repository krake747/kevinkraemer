import { defineRule } from "vite-plus/lint/plugins"

const DIRECTIVE_WITH_DASHES =
    /\b(?:oxlint|eslint)-disable(?:-next-line|-line)?\b|\bfallow-ignore(?:-file|-next-line)?\b/
const TS_EXPECT_ERROR = /@ts-expect-error\b(.*)$/s
const TS_BLANKET = /@ts-(?:ignore|nocheck)\b/
const MIN_REASON_CHARS = 8

function hasDashedReason(text) {
    const separator = text.indexOf(" -- ")
    if (separator === -1) {
        return false
    }

    return text.slice(separator + 4).trim().length >= MIN_REASON_CHARS
}

export const suppressionNeedsReason = defineRule({
    meta: {
        type: "problem",
        docs: {
            description:
                "Every lint, type or dead-code suppression states why; blanket TypeScript suppressions are banned",
        },
        messages: {
            missingReason:
                "Suppression without a reason. Fix the code, or append ` -- <why this cannot be fixed>` to the directive.",
            tsReason: "@ts-expect-error needs a reason after it: say why the type error cannot be fixed.",
            tsBlanket: "Do not use @ts-ignore or @ts-nocheck. Use @ts-expect-error with a reason, or fix the type.",
        },
    },
    create(context) {
        return {
            Program() {
                for (const comment of context.sourceCode.getAllComments()) {
                    const text = comment.value
                    if (TS_BLANKET.test(text)) {
                        context.report({ loc: comment.loc, messageId: "tsBlanket" })
                    } else if (TS_EXPECT_ERROR.test(text)) {
                        const reason = TS_EXPECT_ERROR.exec(text)?.[1] ?? ""
                        if (reason.replace(/^[\s:-]+/, "").trim().length < MIN_REASON_CHARS) {
                            context.report({ loc: comment.loc, messageId: "tsReason" })
                        }
                    } else if (DIRECTIVE_WITH_DASHES.test(text) && !hasDashedReason(text)) {
                        context.report({ loc: comment.loc, messageId: "missingReason" })
                    }
                }
            },
        }
    },
})
