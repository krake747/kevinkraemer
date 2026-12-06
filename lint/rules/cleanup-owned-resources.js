import { defineRule } from "vite-plus/lint/plugins"

import { isUnderSrc } from "./shared.js"

const OPENER_CALLS = new Set([
    "setInterval",
    "setTimeout",
    "debounce",
    "throttle",
    "makeEventListener",
    "makeIntersectionObserver",
])
const OPENER_CONSTRUCTORS = new Set(["AbortController", "IntersectionObserver", "MutationObserver", "ResizeObserver"])
const EFFECT_CALLS = new Set(["createEffect", "createRenderEffect", "createTrackedEffect", "onMount", "onSettled"])
// Primitives that register onCleanup internally (verified in their dist output), so calling them
// where onCleanup is forbidden throws and halts reactivity. createTimeoutLoop and
// createEventListener are absent: the first registers no cleanup, the second uses tryOnCleanup.
const FORBIDDEN_SCOPE_CALLS = new Set(["createTimer", "createPausableTimer", "makePausableTimer"])
const FORBIDDEN_SCOPE_EFFECTS = new Set(["createTrackedEffect", "onSettled"])
const FUNCTION_TYPES = new Set(["ArrowFunctionExpression", "FunctionDeclaration", "FunctionExpression"])

function calleeName(node) {
    if (node.callee.type === "Identifier") {
        return node.callee.name
    }

    return undefined
}

function isFunctionValue(node) {
    return node !== null && node !== undefined && (FUNCTION_TYPES.has(node.type) || node.type === "Identifier")
}

export const cleanupOwnedResources = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Timers, observers, listeners and abort controllers need a cleanup in the same owner",
        },
        messages: {
            missingCleanup:
                "{{ name }} is never released. Register onCleanup(...) in this component or create-* function, or return a cleanup function from its onSettled/createEffect.",
            cleanupInForbiddenScope:
                "{{ name }} registers onCleanup, which Solid forbids inside {{ scope }}. Use a raw timer and return the cleanup instead.",
        },
    },
    create(context) {
        if (!isUnderSrc(context.filename) || /\.spec\.tsx?$/.test(context.filename)) {
            return {}
        }
        const functionStack = []
        const effectStack = []
        const openers = []
        const releasedOwners = new Set()

        function ownerOfCurrentScope() {
            return functionStack[0]
        }

        function recordOpener(node, name) {
            const owner = ownerOfCurrentScope()
            if (owner !== undefined) {
                openers.push({ node, name, owner })
            }
        }

        function enterFunction(node) {
            functionStack.push(node)
        }

        function exitFunction() {
            functionStack.pop()
        }

        return {
            FunctionDeclaration: enterFunction,
            "FunctionDeclaration:exit": exitFunction,
            ArrowFunctionExpression(node) {
                enterFunction(node)
                const parent = node.parent
                if (
                    parent?.type === "CallExpression" &&
                    parent.arguments.includes(node) &&
                    EFFECT_CALLS.has(calleeName(parent) ?? "")
                ) {
                    effectStack.push({ node, name: calleeName(parent) ?? "" })
                    if (FUNCTION_TYPES.has(node.body.type)) {
                        releasedOwners.add(ownerOfCurrentScope())
                    }
                }
            },
            "ArrowFunctionExpression:exit"(node) {
                exitFunction()
                if (effectStack.at(-1)?.node === node) {
                    effectStack.pop()
                }
            },
            FunctionExpression: enterFunction,
            "FunctionExpression:exit": exitFunction,
            ReturnStatement(node) {
                const effect = effectStack.at(-1)
                if (effect !== undefined && functionStack.at(-1) === effect.node && isFunctionValue(node.argument)) {
                    releasedOwners.add(ownerOfCurrentScope())
                }
            },
            CallExpression(node) {
                const name = calleeName(node)
                if (name === "onCleanup") {
                    const owner = ownerOfCurrentScope()
                    if (owner !== undefined) {
                        releasedOwners.add(owner)
                    }
                } else if (name !== undefined && FORBIDDEN_SCOPE_CALLS.has(name)) {
                    const scope = effectStack.findLast((effect) => FORBIDDEN_SCOPE_EFFECTS.has(effect.name))
                    if (scope !== undefined) {
                        context.report({
                            node,
                            messageId: "cleanupInForbiddenScope",
                            data: { name, scope: scope.name },
                        })
                    }
                }
                if (name !== undefined && OPENER_CALLS.has(name)) {
                    recordOpener(node, name)
                }
            },
            NewExpression(node) {
                if (node.callee.type === "Identifier" && OPENER_CONSTRUCTORS.has(node.callee.name)) {
                    recordOpener(node, `new ${node.callee.name}`)
                }
            },
            "Program:exit"() {
                for (const opener of openers) {
                    if (!releasedOwners.has(opener.owner)) {
                        context.report({
                            node: opener.node,
                            messageId: "missingCleanup",
                            data: { name: opener.name },
                        })
                    }
                }
            },
        }
    },
})
