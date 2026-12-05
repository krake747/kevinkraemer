import { defineRule } from "vite-plus/lint/plugins"

import { isUnderSrc } from "./shared.js"

const EFFECTS = new Set(["onSettled", "onMount", "onCleanup", "createEffect", "createRenderEffect", "on"])

function asCallExpression(expression) {
    if (expression === undefined || expression === null) {
        return null
    }
    if (expression.type !== "CallExpression") {
        return null
    }
    return expression
}

function asIdentifier(callee) {
    if (callee === undefined || callee === null) {
        return null
    }
    if (callee.type !== "Identifier") {
        return null
    }
    return callee
}

function isEffectStatement(node) {
    if (node === undefined || node === null || node.type !== "ExpressionStatement") {
        return false
    }
    const call = asCallExpression(node.expression)
    if (call === null) {
        return false
    }
    const callee = asIdentifier(call.callee)
    if (callee === null) {
        return false
    }
    return EFFECTS.has(callee.name)
}

function leadingIndent(sourceCode, node) {
    const lineText = sourceCode.lines[node.loc.start.line - 1] ?? ""
    const match = lineText.match(/^\s*/)
    return match === null ? "" : match[0]
}

function hasBlankBetween(sourceCode, before, after) {
    if (before === null || before === undefined || after === null || after === undefined) {
        return true
    }
    if (before.loc.end.line === after.loc.start.line) {
        return false
    }
    return after.loc.start.line - before.loc.end.line >= 2
}

export const blankAroundEffects = defineRule({
    meta: {
        type: "suggestion",
        docs: {
            description: "Keep effect calls visually separate from setup state",
        },
        fixable: "code",
        messages: {
            missingBefore: "Add a blank line before this effect call.",
            missingAfter: "Add a blank line after this effect call.",
        },
    },
    create(context) {
        if (!isUnderSrc(context.filename)) {
            return {}
        }
        return {
            ExpressionStatement(node) {
                if (!isEffectStatement(node)) {
                    return
                }
                const parent = node.parent
                if (parent === undefined || parent === null || parent.type !== "BlockStatement") {
                    return
                }
                const index = parent.body.indexOf(node)
                if (index <= 0) {
                    return
                }
                const first = context.sourceCode.getFirstToken(node)
                const tokenBefore = context.sourceCode.getTokenBefore(node, { includeComments: true })
                if (!hasBlankBetween(context.sourceCode, tokenBefore, first)) {
                    context.report({
                        node,
                        messageId: "missingBefore",
                        fix(fixer) {
                            if (tokenBefore === null || tokenBefore === undefined) {
                                return null
                            }
                            if (first === null || first === undefined) {
                                return null
                            }
                            const indent = leadingIndent(context.sourceCode, node)
                            return fixer.replaceTextRange([tokenBefore.range[1], first.range[0]], `\n\n${indent}`)
                        },
                    })
                }
                if (index >= parent.body.length - 1) {
                    return
                }
                const last = context.sourceCode.getLastToken(node)
                const tokenAfter = context.sourceCode.getTokenAfter(node, { includeComments: true })
                if (!hasBlankBetween(context.sourceCode, last, tokenAfter)) {
                    const next = parent.body[index + 1]
                    context.report({
                        node,
                        messageId: "missingAfter",
                        fix(fixer) {
                            if (last === null || last === undefined) {
                                return null
                            }
                            if (tokenAfter === null || tokenAfter === undefined) {
                                return null
                            }
                            const indent = leadingIndent(context.sourceCode, next)
                            return fixer.replaceTextRange([last.range[1], tokenAfter.range[0]], `\n\n${indent}`)
                        },
                    })
                }
            },
        }
    },
})
