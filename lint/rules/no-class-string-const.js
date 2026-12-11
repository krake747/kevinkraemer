import { defineRule } from "vite-plus/lint/plugins"

const BARE_UTILITIES = new Set([
    "absolute",
    "block",
    "contents",
    "fixed",
    "flex",
    "grid",
    "hidden",
    "isolate",
    "relative",
    "static",
    "sticky",
    "truncate",
])

function isUtilityToken(token) {
    if (BARE_UTILITIES.has(token)) {
        return true
    }
    if (token.includes("//") || token.includes(".") || token.includes("_")) {
        return false
    }
    if (/^(?:[a-z][a-z0-9-]*:)+[^:]+$/.test(token)) {
        return true
    }
    if (/^-?[a-z]+(?:-[a-z0-9]+)+(?:\/[a-z0-9]+)?$/.test(token)) {
        return true
    }
    if (/^(?:[a-z][a-z0-9-]*:)*[a-z-]+-\[[^\s[\]]+\](?:\/\S+)?$/.test(token)) {
        return true
    }
    return false
}

function looksLikeTailwind(classString) {
    const tokens = classString.split(/\s+/).filter((token) => token.length > 0)
    return tokens.filter((token) => isUtilityToken(token)).length >= 2
}

function staticText(init) {
    if (init.type === "Literal" && typeof init.value === "string") {
        return init.value
    }
    if (init.type === "TemplateLiteral" && init.expressions.length === 0) {
        return init.quasis.map((part) => part.value.cooked ?? "").join("")
    }
    return null
}

const MERGE_CALLEES = new Set(["cx", "clsx", "cn"])

function isMergeCall(node) {
    return node.type === "CallExpression" && node.callee.type === "Identifier" && MERGE_CALLEES.has(node.callee.name)
}

function isCvaDefinition(node) {
    return node.type === "CallExpression" && node.callee.type === "Identifier" && node.callee.name === "cva"
}

function isStaticRecipeElement(element) {
    if (element === null || element.type === "SpreadElement") {
        return false
    }
    return isStaticRecipeValue(element)
}

function isStaticRecipeProperty(property) {
    if (property.type !== "Property" || property.computed) {
        return false
    }
    return isStaticRecipeValue(property.value)
}

function isStaticRecipeValue(node) {
    if (staticText(node) !== null) {
        return true
    }
    if (node.type === "Literal") {
        return true
    }
    if (node.type === "ArrayExpression") {
        return node.elements.every(isStaticRecipeElement)
    }
    if (node.type === "ObjectExpression") {
        return node.properties.every(isStaticRecipeProperty)
    }
    return false
}

function isStaticRecipeCall(node) {
    if (node.type !== "CallExpression" || node.callee.type !== "Identifier") {
        return false
    }
    if (node.callee.name === "cva" || MERGE_CALLEES.has(node.callee.name)) {
        return false
    }
    return node.arguments.every((argument) => argument.type !== "SpreadElement" && isStaticRecipeValue(argument))
}

function isStaticMergeCallArg(node, collected) {
    if (isMergeCall(node)) {
        return isStaticMergeCall(node, collected)
    }
    if (isCvaDefinition(node)) {
        return false
    }
    return isStaticRecipeCall(node)
}

function isStaticMergeArg(node, collected) {
    const text = staticText(node)
    if (text !== null) {
        collected.push(text)
        return true
    }
    if (node.type === "Literal") {
        return true
    }
    if (node.type !== "CallExpression") {
        return false
    }
    return isStaticMergeCallArg(node, collected)
}

function isStaticMergeCall(node, collected) {
    if (!isMergeCall(node)) {
        return false
    }
    for (const argument of node.arguments) {
        if (argument.type === "SpreadElement") {
            return false
        }
        if (!isStaticMergeArg(argument, collected)) {
            return false
        }
    }
    return true
}

function isClassConstInit(init) {
    const classString = staticText(init)
    if (classString !== null) {
        return looksLikeTailwind(classString)
    }
    if (!isMergeCall(init)) {
        return false
    }
    const collected = []
    return isStaticMergeCall(init, collected) && collected.length > 0
}

export const noClassStringConst = defineRule({
    meta: {
        type: "suggestion",
        docs: {
            description: "Keep Tailwind class strings at the use site instead of module-level constants",
        },
        messages: {
            classConst: "Module-level class string; inline it at the use site instead of naming it.",
        },
    },
    create(context) {
        function checkDeclarator(declarator) {
            if (declarator.id.type !== "Identifier" || declarator.init === null) {
                return
            }
            if (isClassConstInit(declarator.init)) {
                context.report({ node: declarator.init, messageId: "classConst" })
            }
        }

        function checkDeclaration(declaration) {
            if (declaration.type !== "VariableDeclaration" || declaration.kind !== "const") {
                return
            }
            for (const declarator of declaration.declarations) {
                checkDeclarator(declarator)
            }
        }
        return {
            Program(program) {
                for (const statement of program.body) {
                    if (statement.type === "ExportNamedDeclaration" && statement.declaration !== null) {
                        checkDeclaration(statement.declaration)
                    } else {
                        checkDeclaration(statement)
                    }
                }
            },
        }
    },
})
