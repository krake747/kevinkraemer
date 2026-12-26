import { defineRule } from "vite-plus/lint/plugins"

import { isUnderSrc } from "./shared.js"

const WRAPPERS = new Set(["VoidProps", "ParentProps", "ComponentProps", "FlowProps", "RouteProps"])

function unwrapParenthesized(node) {
    let current = node
    while (current?.type === "TSParenthesizedType") {
        current = current.typeAnnotation
    }
    return current
}

function referenceName(node) {
    if (node.type !== "TSTypeReference") {
        return null
    }
    if (node.typeName.type === "Identifier") {
        return node.typeName.name
    }
    if (node.typeName.type === "TSQualifiedName" && node.typeName.right.type === "Identifier") {
        return node.typeName.right.name
    }
    return null
}

function asTypeLiteral(node) {
    const unwrapped = unwrapParenthesized(node)
    return unwrapped?.type === "TSTypeLiteral" ? unwrapped : null
}

function localAliasBody(node, aliases) {
    if (node.typeName.type !== "Identifier") {
        return null
    }
    const name = referenceName(node)
    if (name === null || WRAPPERS.has(name)) {
        return null
    }
    return aliases.get(name) ?? null
}

function resolveLiteral(annotation, aliases) {
    const node = unwrapParenthesized(annotation)
    if (node === undefined || node === null) {
        return null
    }
    if (node.type === "TSTypeLiteral") {
        return node
    }
    if (node.type !== "TSTypeReference") {
        return null
    }
    return asTypeLiteral(localAliasBody(node, aliases))
}

function keyName(key) {
    if (key?.type === "Identifier") {
        return key.name
    }
    if (key?.type === "Literal" && typeof key.value === "string") {
        return key.value
    }
    return null
}

function hasChildrenMember(literal) {
    return literal.members.some((member) => member.computed !== true && keyName(member.key) === "children")
}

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

function isPropsObject(node, propsName) {
    return node.object?.type === "Identifier" && node.object.name === propsName
}

function propertyIsChildren(node) {
    if (node.computed === true) {
        return node.property?.type === "Literal" && node.property.value === "children"
    }
    return node.property?.type === "Identifier" && node.property.name === "children"
}

function isChildrenMember(node, propsName) {
    return node.type === "MemberExpression" && isPropsObject(node, propsName) && propertyIsChildren(node)
}

function isDestructuredChildren(node, propsName) {
    if (node.type !== "VariableDeclarator" || node.id?.type !== "ObjectPattern") {
        return false
    }
    if (node.init?.type !== "Identifier" || node.init.name !== propsName) {
        return false
    }
    return node.id.properties.some(
        (property) =>
            property.type === "Property" && property.computed !== true && keyName(property.key) === "children",
    )
}

function isPropsSpread(node, propsName) {
    return (
        node.type === "JSXSpreadAttribute" && node.argument?.type === "Identifier" && node.argument.name === propsName
    )
}

function bodyReadsChildren(fn, propsName) {
    let found = false
    walkAST(
        fn.body,
        (node) => {
            if (found) {
                return
            }
            if (
                isChildrenMember(node, propsName) ||
                isDestructuredChildren(node, propsName) ||
                isPropsSpread(node, propsName)
            ) {
                found = true
            }
        },
        new Set(),
    )
    return found
}

function propsParam(fn) {
    const [param] = fn.params
    if (param === undefined || param.type !== "Identifier" || param.typeAnnotation === undefined) {
        return null
    }
    return {
        propsName: param.name,
        annotation: param.typeAnnotation.typeAnnotation,
    }
}

function checkCandidate(context, candidate, aliases) {
    const literal = resolveLiteral(candidate.annotation, aliases)
    if (literal === null) {
        return
    }
    if (hasChildrenMember(literal)) {
        return
    }
    if (bodyReadsChildren(candidate.fn, candidate.propsName)) {
        return
    }
    context.report({
        node: candidate.node,
        messageId: "dataOnlyVoidProps",
        data: { name: candidate.componentName },
    })
}

export const dataOnlyVoidProps = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Data-only components wrap their props type in VoidProps",
        },
        messages: {
            dataOnlyVoidProps: "Data-only {{name}} never reads children; wrap its props type in VoidProps<...>.",
        },
    },
    create(context) {
        if (
            !isUnderSrc(context.filename) ||
            !context.filename.endsWith(".tsx") ||
            context.filename.includes(".spec.")
        ) {
            return {}
        }
        const aliases = new Map()
        const candidates = []
        function queue(fn, componentName, node) {
            if (!/^[A-Z]/.test(componentName)) {
                return
            }
            const target = propsParam(fn)
            if (target === null) {
                return
            }
            candidates.push({
                fn,
                componentName,
                node,
                propsName: target.propsName,
                annotation: target.annotation,
            })
        }
        return {
            TSTypeAliasDeclaration(node) {
                aliases.set(node.id.name, node.typeAnnotation)
            },
            FunctionDeclaration(node) {
                if (node.id !== null) {
                    queue(node, node.id.name, node.id)
                }
            },
            VariableDeclarator(node) {
                if (node.id.type !== "Identifier") {
                    return
                }
                if (node.init?.type !== "ArrowFunctionExpression" && node.init?.type !== "FunctionExpression") {
                    return
                }
                queue(node.init, node.id.name, node.id)
            },
            "Program:exit"() {
                for (const candidate of candidates) {
                    checkCandidate(context, candidate, aliases)
                }
            },
        }
    },
})
