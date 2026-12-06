import { defineRule } from "vite-plus/lint/plugins"

import { isUnderEdge, isUnderSrc } from "./shared.js"

const OWNED_LITERALS = {
    "(prefers-reduced-motion: reduce)": {
        home: "src/pattern/create-prefers-reduced-motion.ts",
        use: "createPrefersReducedMotion() from src/pattern/create-prefers-reduced-motion.ts",
    },
    "The answer did not arrive. Try again.": {
        home: "src/features/ama/client.ts",
        use: "ANSWER_DID_NOT_ARRIVE from src/features/ama/client.ts",
    },
    "application/json; charset=utf-8": {
        home: "src/core/site/respond.ts",
        use: "JSON_CONTENT_TYPE or jsonResponse() from src/core/site/respond.ts",
    },
    "Accept, Accept-Encoding": {
        home: "src/core/site/vary.ts",
        use: "NEGOTIATED_VARY or NEGOTIATED_VARY_TOKENS from src/core/site/vary.ts",
    },
    "public, max-age=3600": {
        home: "src/core/site/cache-control.ts",
        use: "PUBLIC_HOUR_CACHE from src/core/site/cache-control.ts",
    },
    "public, max-age=86400": {
        home: "src/core/site/cache-control.ts",
        use: "PUBLIC_DAY_CACHE from src/core/site/cache-control.ts",
    },
    "public, max-age=31536000, immutable": {
        home: "src/core/site/cache-control.ts",
        use: "PUBLIC_IMMUTABLE_CACHE from src/core/site/cache-control.ts",
    },
}

export const singleSourceLiteral = defineRule({
    meta: {
        type: "suggestion",
        docs: {
            description: "A shared contract literal lives in one module; import it instead of retyping it",
        },
        messages: {
            retyped: 'Do not retype "{{ literal }}". Use {{ use }}.',
        },
    },
    create(context) {
        if (
            !(isUnderSrc(context.filename) || isUnderEdge(context.filename)) ||
            /\.spec\.tsx?$/.test(context.filename)
        ) {
            return {}
        }

        return {
            Literal(node) {
                if (typeof node.value !== "string") {
                    return
                }
                const owned = Object.hasOwn(OWNED_LITERALS, node.value) ? OWNED_LITERALS[node.value] : undefined
                if (owned === undefined || context.filename.endsWith(owned.home)) {
                    return
                }
                context.report({ node, messageId: "retyped", data: { literal: node.value, use: owned.use } })
            },
        }
    },
})
