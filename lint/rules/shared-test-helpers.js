import { defineRule } from "vite-plus/lint/plugins"

const LOCAL_HELPERS = new Set(["renderAttached", "tick", "settle"])

function isSpec(filename) {
    return /\.spec\.tsx?$/.test(filename)
}

function isTestingModule(filename) {
    return /(^|\/)src\/testing\//.test(filename)
}

function checkName(context, node, name) {
    if (!LOCAL_HELPERS.has(name)) {
        return
    }
    context.report({ node, messageId: "localHelper", data: { name } })
}

export const sharedTestHelpers = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Browser specs import shared helpers from @testing/render instead of redeclaring them",
        },
        messages: {
            localHelper: 'Do not declare {{name}} locally. Import it from "@testing/render".',
        },
    },
    create(context) {
        if (!isSpec(context.filename) || isTestingModule(context.filename)) {
            return {}
        }
        return {
            FunctionDeclaration(node) {
                if (node.id !== null) {
                    checkName(context, node.id, node.id.name)
                }
            },
            VariableDeclarator(node) {
                if (node.id.type === "Identifier") {
                    checkName(context, node.id, node.id.name)
                }
            },
        }
    },
})
