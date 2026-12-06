import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { noHostPropsOmit } from "./no-host-props-omit.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/no-host-props-omit", noHostPropsOmit, {
    valid: [
        {
            name: "host props taken plain and extended",
            filename: "src/ui/panel-label.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nimport { omit } from "solid-js"\nexport function PanelLabel(props: ComponentProps<"div"> & { tone?: "plain" }) {\nconst rest = omit(props, "class", "children", "tone")\nreturn <div {...rest} />\n}`,
        },
        {
            name: "Omit on a wrapped component stays allowed",
            filename: "src/ui/toggle.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nimport { omit } from "solid-js"\nexport function Toggle(props: Omit<ComponentProps<typeof TogglePrimitive>, "pressed"> & { selected?: boolean }) {\nconst rest = omit(props, "selected", "class", "children")\nreturn <button {...rest} />\n}`,
        },
        {
            name: "Omit on a non-host type stays allowed",
            filename: "src/ui/badge.tsx",
            code: `import { omit } from "solid-js"\ntype BadgeProps = Omit<BadgeBase, "tone"> & { tone?: "plain" }\nexport function Badge(props: BadgeProps) {\nconst rest = omit(props, "class", "children")\nreturn <span {...rest} />\n}`,
        },
        {
            name: "files outside ui and pattern are skipped",
            filename: "src/features/log/card.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nexport function LogCard(props: Omit<ComponentProps<"div">, "id"> & { id: string }) {\nreturn <div />\n}`,
        },
    ],
    invalid: [
        {
            name: "Omit narrowing a native key is banned",
            filename: "src/ui/button.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nimport { omit } from "solid-js"\nexport function Button(props: Omit<ComponentProps<"button">, "type"> & { type?: "plain" }) {\nconst rest = omit(props, "variant", "class", "children")\nreturn <button {...rest} />\n}`,
            errors: [{ messageId: "noHostPropsOmit" }],
        },
        {
            name: "Omit around an intersection holding host props is banned",
            filename: "src/pattern/code-block.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nimport { omit } from "solid-js"\ntype CodeBlockProps = Omit<ComponentProps<"div">, "children"> & { children: string }\nexport function CodeBlock(props: CodeBlockProps) {\nconst rest = omit(props, "class", "children")\nreturn <pre {...rest} />\n}`,
            errors: [{ messageId: "noHostPropsOmit" }],
        },
    ],
})
