import { defineRule } from "vite-plus/lint/plugins"

import { templateText } from "./shared.js"

const FEATURED_ROW_TOKENS = ["border-t", "border-kk-line/80", "py-10", "md:flex-row", "md:gap-12"]
const OWNER = "src/pattern/register.tsx"

function hasFeaturedRowClass(value) {
    const tokens = new Set(value.split(/\s+/).filter((token) => token.length > 0))
    return FEATURED_ROW_TOKENS.every((token) => tokens.has(token))
}

export const sharedFeaturedRow = defineRule({
    meta: {
        type: "problem",
        docs: {
            description: "Featured rows compose the shared pattern instead of duplicating the row markup",
        },
        messages: {
            handRolled: 'Do not hand-roll a featured row. Use FeaturedRow from "@pattern/register".',
        },
    },
    create(context) {
        if (
            !context.filename.endsWith(".tsx") ||
            /\.spec\.tsx?$/.test(context.filename) ||
            context.filename.endsWith(OWNER)
        ) {
            return {}
        }

        function check(node, value) {
            if (hasFeaturedRowClass(value)) {
                context.report({ node, messageId: "handRolled" })
            }
        }
        return {
            Literal(node) {
                if (typeof node.value === "string") {
                    check(node, node.value)
                }
            },
            TemplateLiteral(node) {
                check(node, templateText(node))
            },
        }
    },
})
