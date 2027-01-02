import { definePlugin } from "vite-plus/lint/plugins"

import { aliasImports } from "./rules/alias-imports.js"
import { blankAroundEffects } from "./rules/blank-around-effects.js"
import { blankBeforeReturn } from "./rules/blank-before-return.js"
import { cleanupOwnedResources } from "./rules/cleanup-owned-resources.js"
import { componentPropsOmit } from "./rules/component-props-omit.js"
import { cvaClassProp } from "./rules/cva-class-prop.js"
import { dataOnlyVoidProps } from "./rules/data-only-void-props.js"
import { featureNames } from "./rules/feature-names.js"
import { noClassStringConst } from "./rules/no-class-string-const.js"
import { noContentElementProps } from "./rules/no-content-element-props.js"
import { noDescribeFunctionTitle } from "./rules/no-describe-function-title.js"
import { noHostPropsOmit } from "./rules/no-host-props-omit.js"
import { noProseComments } from "./rules/no-prose-comments.js"
import { noRawColor } from "./rules/no-raw-color.js"
import { noRepeatedSearchHints } from "./rules/no-repeated-search-hints.js"
import { noSeparateLeading } from "./rules/no-separate-leading.js"
import { noStylesImport } from "./rules/no-styles-import.js"
import { noTransitionAll } from "./rules/no-transition-all.js"
import { preferSolidControlFlow } from "./rules/prefer-solid-control-flow.js"
import { routeSeoPath } from "./rules/route-seo-path.js"
import { routeShape } from "./rules/route-shape.js"
import { sharedTestHelpers } from "./rules/shared-test-helpers.js"
import { singleSourceLiteral } from "./rules/single-source-literal.js"
import { strictTypes } from "./rules/strict-types.js"
import { suppressionNeedsReason } from "./rules/suppression-needs-reason.js"

export default definePlugin({
    meta: { name: "kk" },
    rules: {
        "alias-imports": aliasImports,
        "blank-around-effects": blankAroundEffects,
        "blank-before-return": blankBeforeReturn,
        "cleanup-owned-resources": cleanupOwnedResources,
        "component-props-omit": componentPropsOmit,
        "no-content-element-props": noContentElementProps,
        "no-host-props-omit": noHostPropsOmit,
        "cva-class-prop": cvaClassProp,
        "data-only-void-props": dataOnlyVoidProps,
        "feature-names": featureNames,
        "no-class-string-const": noClassStringConst,
        "no-describe-function-title": noDescribeFunctionTitle,
        "no-prose-comments": noProseComments,
        "no-raw-color": noRawColor,
        "no-repeated-search-hints": noRepeatedSearchHints,
        "no-separate-leading": noSeparateLeading,
        "no-styles-import": noStylesImport,
        "prefer-solid-control-flow": preferSolidControlFlow,
        "no-transition-all": noTransitionAll,
        "route-seo-path": routeSeoPath,
        "route-shape": routeShape,
        "shared-test-helpers": sharedTestHelpers,
        "single-source-literal": singleSourceLiteral,
        "strict-types": strictTypes,
        "suppression-needs-reason": suppressionNeedsReason,
    },
})
