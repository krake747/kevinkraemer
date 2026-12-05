import { defineRule } from "vite-plus/lint/plugins"

import { isUnderSrc } from "./shared.js"

function isFirstStatement(node) {
    const parent = node.parent
    if (parent === undefined || parent === null) {
        return false
    }
    if (parent.type === "BlockStatement" || parent.type === "StaticBlock" || parent.type === "Program") {
        return parent.body[0] === node
    }
    if (parent.type === "SwitchCase") {
        return parent.consequent[0] === node
    }
    return false
}

function siblingsBefore(node) {
    const parent = node.parent
    if (parent === undefined || parent === null) {
        return null
    }
    if (parent.type === "BlockStatement" || parent.type === "StaticBlock" || parent.type === "Program") {
        return parent.body.slice(0, parent.body.indexOf(node))
    }
    if (parent.type === "SwitchCase") {
        return parent.consequent.slice(0, parent.consequent.indexOf(node))
    }
    return null
}

function onlyDeclarations(siblings) {
    return siblings.every((sibling) => sibling.type === "VariableDeclaration" || sibling.type === "FunctionDeclaration")
}

function leadingIndent(sourceCode, node) {
    const lineText = sourceCode.lines[node.loc.start.line - 1] ?? ""
    const match = lineText.match(/^\s*/)
    return match === null ? "" : match[0]
}

function hasBlankBefore(sourceCode, node) {
    const tokenBefore = sourceCode.getTokenBefore(node, { includeComments: true })
    if (tokenBefore === null || tokenBefore === undefined) {
        return true
    }
    if (tokenBefore.loc.end.line === node.loc.start.line) {
        return false
    }
    return node.loc.start.line - tokenBefore.loc.end.line >= 2
}

export const blankBeforeReturn = defineRule({
    meta: {
        type: "suggestion",
        docs: {
            description: "Require a blank line before return, except when return opens its block",
        },
        fixable: "code",
        messages: {
            missingBlank: "Add a blank line before return.",
        },
    },
    create(context) {
        if (!isUnderSrc(context.filename)) {
            return {}
        }
        return {
            ReturnStatement(node) {
                if (isFirstStatement(node)) {
                    return
                }
                const siblings = siblingsBefore(node)
                if (siblings !== null && onlyDeclarations(siblings)) {
                    return
                }
                if (hasBlankBefore(context.sourceCode, node)) {
                    return
                }
                const returnToken = context.sourceCode.getFirstToken(node)
                const tokenBefore = context.sourceCode.getTokenBefore(node, { includeComments: true })
                context.report({
                    node,
                    messageId: "missingBlank",
                    fix(fixer) {
                        if (tokenBefore === null || tokenBefore === undefined) {
                            return null
                        }
                        if (returnToken === null || returnToken === undefined) {
                            return null
                        }
                        const indent = leadingIndent(context.sourceCode, node)
                        return fixer.replaceTextRange([tokenBefore.range[1], returnToken.range[0]], `\n\n${indent}`)
                    },
                })
            },
        }
    },
})
