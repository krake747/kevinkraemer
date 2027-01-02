import { defineRule } from "vite-plus/lint/plugins"

import { isUnderSrc } from "./shared.js"

const SEARCH_ATTRIBUTES = ["autocomplete", "autocapitalize", "spellcheck", "enterkeyhint", "inputmode"]

const SEARCH_DEFAULTS = {
    autocomplete: "off",
    autocapitalize: "none",
    spellcheck: "false",
    enterkeyhint: "search",
    inputmode: "search",
}

function attributeName(attribute) {
    if (attribute.type !== "JSXAttribute") {
        return null
    }
    if (attribute.name.type === "JSXIdentifier") {
        return attribute.name.name.toLowerCase()
    }
    return null
}

function isSearchCall(node) {
    if (node.type !== "CallExpression" || node.callee.type !== "Identifier" || node.callee.name !== "inputHints") {
        return false
    }
    const [kind] = node.arguments
    return kind?.type === "Literal" && kind.value === "search"
}

function valueMatchesSearchHint(name, attribute) {
    const value = attribute.value
    if (value === null) {
        return false
    }
    if (value.type === "Literal") {
        return String(value.value) === SEARCH_DEFAULTS[name]
    }
    if (value.type !== "JSXExpressionContainer" || value.expression.type !== "Literal") {
        return false
    }
    return String(value.expression.value) === SEARCH_DEFAULTS[name]
}

function repeatedSearchHints(node) {
    const matched = new Set()
    for (const attribute of node.attributes) {
        const name = attributeName(attribute)
        if (name === null || !SEARCH_ATTRIBUTES.includes(name)) {
            continue
        }
        if (valueMatchesSearchHint(name, attribute)) {
            matched.add(name)
        }
    }
    return matched.size === SEARCH_ATTRIBUTES.length
}

export const noRepeatedSearchHints = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Search input hints come from Input, CommandInput, and searchInputHints",
        },
        messages: {
            repeatedSearchHints:
                "Remove repeated search input hints; Input, CommandInput, and searchInputHints from @ui/input provide the defaults.",
        },
    },
    create(context) {
        if (
            !isUnderSrc(context.filename) ||
            /\.spec\./.test(context.filename) ||
            context.filename.endsWith("src/ui/input.tsx")
        ) {
            return {}
        }
        const calls = []
        const elements = []
        return {
            CallExpression(node) {
                if (isSearchCall(node)) {
                    calls.push(node)
                }
            },
            JSXOpeningElement(node) {
                if (repeatedSearchHints(node)) {
                    elements.push(node)
                }
            },
            "Program:exit"() {
                for (const node of calls.length > 0 ? calls : elements) {
                    context.report({ node, messageId: "repeatedSearchHints" })
                }
            },
        }
    },
})
