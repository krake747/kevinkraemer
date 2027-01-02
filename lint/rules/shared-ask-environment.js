import { defineRule } from "vite-plus/lint/plugins"

import { isUnderEdge, isUnderSrc } from "./shared.js"

const ASK_ENVIRONMENT_KEYS = new Set([
    "TYPESAFE_API_KEY",
    "OPENAI_API_KEY",
    "TYPESAFE_BASE_URL",
    "OPENAI_BASE_URL",
    "CLOUDFLARE_AI_GATEWAY_TOKEN",
])
const OWNER = "src/core/ask/keys.ts"

function propertyName(property) {
    if (property.computed === true) {
        return null
    }
    if (property.key?.type === "Identifier") {
        return property.key.name
    }
    if (property.key?.type === "Literal" && typeof property.key.value === "string") {
        return property.key.value
    }
    return null
}

function memberPropertyName(node) {
    if (node.type !== "MemberExpression") {
        return null
    }
    if (node.computed === true) {
        if (node.property?.type === "Literal" && typeof node.property.value === "string") {
            return node.property.value
        }
        return null
    }
    if (node.property?.type === "Identifier") {
        return node.property.name
    }
    return null
}

function isAskEnvironmentMapping(node) {
    const mapped = new Set()
    for (const property of node.properties) {
        if (property.type !== "Property" || property.kind !== "init") {
            continue
        }
        const name = propertyName(property)
        if (name === null || !ASK_ENVIRONMENT_KEYS.has(name)) {
            continue
        }
        if (memberPropertyName(property.value) !== name) {
            continue
        }
        mapped.add(name)
    }
    return mapped.size === ASK_ENVIRONMENT_KEYS.size
}

export const sharedAskEnvironment = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Select ask environment keys through readAskEnvironment from src/core/ask/keys.ts",
        },
        messages: {
            inlineMapping:
                "Do not map ask environment keys inline. Use readAskEnvironment(environment) from src/core/ask/keys.ts.",
        },
    },
    create(context) {
        if (
            !(isUnderSrc(context.filename) || isUnderEdge(context.filename)) ||
            /\.spec\.tsx?$/.test(context.filename) ||
            context.filename.endsWith(OWNER)
        ) {
            return {}
        }
        return {
            ObjectExpression(node) {
                if (isAskEnvironmentMapping(node)) {
                    context.report({ node, messageId: "inlineMapping" })
                }
            },
        }
    },
})
