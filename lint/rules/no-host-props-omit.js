import { defineRule } from "vite-plus/lint/plugins"

import { isUiOrPatternTsx } from "./shared.js"

function walkAST(node, onNode, seen) {
    if (node === null || typeof node !== "object" || seen.has(node)) {
        return
    }
    seen.add(node)
    onNode(node)
    for (const [key, value] of Object.entries(node)) {
        if (key === "parent") {
            continue
        }
        if (Array.isArray(value)) {
            for (const item of value) {
                walkAST(item, onNode, seen)
            }
        } else {
            walkAST(value, onNode, seen)
        }
    }
}

function isTypeReference(node, name) {
    return node.type === "TSTypeReference" && node.typeName.type === "Identifier" && node.typeName.name === name
}

function singleTypeParam(node) {
    const params = node.typeArguments?.params ?? []
    return params.length === 1 ? params[0] : undefined
}

function stringLiteral(node) {
    if (node === undefined || node.type !== "TSLiteralType" || node.literal.type !== "Literal") {
        return null
    }
    return typeof node.literal.value === "string" ? node.literal.value : null
}

function hostTag(node) {
    if (!isTypeReference(node, "ComponentProps")) {
        return null
    }
    return stringLiteral(singleTypeParam(node))
}

function hostTagUnder(node) {
    let tag = null
    walkAST(
        node,
        (child) => {
            if (tag === null) {
                tag = hostTag(child)
            }
        },
        new Set(),
    )
    return tag
}

export const noHostPropsOmit = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "UI components take host props plain; Omit on ComponentProps<tag> is not allowed",
        },
        messages: {
            noHostPropsOmit:
                'Do not Omit keys of ComponentProps<"{{tag}}">; accept the host props as-is and extend them.',
        },
    },
    create(context) {
        if (!isUiOrPatternTsx(context.filename)) {
            return {}
        }
        return {
            TSTypeReference(node) {
                if (node.typeName.type !== "Identifier" || node.typeName.name !== "Omit") {
                    return
                }
                const [first] = node.typeArguments?.params ?? []
                if (first === undefined) {
                    return
                }
                const tag = hostTagUnder(first)
                if (tag === null) {
                    return
                }
                context.report({ node, messageId: "noHostPropsOmit", data: { tag } })
            },
        }
    },
})
