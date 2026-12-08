import { defineRule } from "vite-plus/lint/plugins"

import { isUnderEdge, isUnderSrc } from "./shared.js"

const CODE_EXTENSIONS = new Set(["cjs", "cts", "js", "jsx", "mjs", "mts", "ts", "tsx"])

function isRelative(specifier) {
    if (specifier.startsWith("./")) {
        return true
    }
    return specifier.startsWith("../")
}

function isAlias(specifier) {
    return specifier.startsWith("@")
}

function extension(specifier) {
    const bareSpecifier = specifier.split("?")[0].split("#")[0]
    const base = bareSpecifier.slice(bareSpecifier.lastIndexOf("/") + 1)
    const dot = base.lastIndexOf(".")
    if (dot === -1) {
        return ""
    }
    return base.slice(dot + 1).toLowerCase()
}

function isCodeSpecifier(specifier) {
    const fileExtension = extension(specifier)
    if (fileExtension === "") {
        return true
    }
    return CODE_EXTENSIONS.has(fileExtension)
}

function isAllowlisted(filename) {
    if (filename.endsWith("src/core/site/problem.ts") || filename.endsWith("src/core/content/content-intake.ts")) {
        return true
    }
    return (
        filename.endsWith("src/core/site/descriptors.ts") ||
        filename.endsWith("src/core/site/urls.ts") ||
        filename.endsWith("src/core/site/negotiation.ts") ||
        filename.endsWith("src/core/site/negotiation-descriptor.ts") ||
        filename.endsWith("src/core/site/negotiation-handler.ts") ||
        filename.endsWith("src/core/site/negotiation-markdown.ts") ||
        filename.endsWith("src/core/site/negotiation-rate-limit.ts")
    )
}

export const aliasImports = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Use alias imports instead of relative imports for TS/JS modules under src/",
        },
        messages: {
            relativeImport: "Use an alias import instead of relative {{specifier}}.",
            aliasImport: "Use a relative import instead of alias {{specifier}} in edge files.",
        },
    },
    create(context) {
        if (isUnderEdge(context.filename)) {
            function checkEdgeImport(node) {
                const specifier = node.source?.value
                if (typeof specifier !== "string") {
                    return
                }
                if (!isAlias(specifier)) {
                    return
                }
                if (!isCodeSpecifier(specifier)) {
                    return
                }
                context.report({ node, messageId: "aliasImport", data: { specifier } })
            }
            return {
                ImportDeclaration: checkEdgeImport,
                ExportAllDeclaration: checkEdgeImport,
                ExportNamedDeclaration(node) {
                    if (node.source !== null) {
                        checkEdgeImport(node)
                    }
                },
            }
        }
        if (!isUnderSrc(context.filename)) {
            return {}
        }
        if (isAllowlisted(context.filename)) {
            return {}
        }
        function checkImport(node) {
            const specifier = node.source?.value
            if (typeof specifier !== "string") {
                return
            }
            if (!isRelative(specifier)) {
                return
            }
            if (!isCodeSpecifier(specifier)) {
                return
            }
            context.report({ node, messageId: "relativeImport", data: { specifier } })
        }
        return {
            ImportDeclaration: checkImport,
            ExportAllDeclaration: checkImport,
            ExportNamedDeclaration(node) {
                if (node.source !== null) {
                    checkImport(node)
                }
            },
        }
    },
})
