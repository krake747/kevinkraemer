import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { dataOnlyVoidProps } from "./data-only-void-props.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/data-only-void-props", dataOnlyVoidProps, {
    valid: [
        {
            name: "data-only component wrapped in VoidProps",
            filename: "src/features/lab/value-chart.tsx",
            code: `import type { VoidProps } from "solid-js"\nexport function LabValueChartReadout(props: VoidProps<{ format: (amount: number) => string }>) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "renders children with ParentProps",
            filename: "src/pattern/page.tsx",
            code: `import type { ParentProps } from "solid-js"\nexport function PageColumn(props: ParentProps<{ class?: string }>) {\nreturn <div>{props.children}</div>\n}`,
        },
        {
            name: "host component takes ComponentProps",
            filename: "src/ui/button.tsx",
            code: `import type { ComponentProps } from "@solidjs/web"\nexport function Button(props: ComponentProps<"button">) {\nreturn <button>{props.children}</button>\n}`,
        },
        {
            name: "FlowProps wrapper stays allowed",
            filename: "src/features/lab/value-chart.tsx",
            code: `import type { FlowProps } from "solid-js"\nexport function LabValueChartFlow(props: FlowProps<{ format: (amount: number) => string }>) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "inline props type including children stays allowed",
            filename: "src/features/lab/value-chart.tsx",
            code: `export function LabValueChartReadout(props: { format: (amount: number) => string; children?: string }) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "component reading props.children stays allowed",
            filename: "src/features/lab/value-chart.tsx",
            code: `export function LabValueChartReadout(props: { format: (amount: number) => string }) {\nreturn <p>{props.children}</p>\n}`,
        },
        {
            name: "component destructuring children stays allowed",
            filename: "src/features/lab/value-chart.tsx",
            code: `export function LabValueChartReadout(props: { format: (amount: number) => string }) {\nconst { children } = props\nreturn <p>{children}</p>\n}`,
        },
        {
            name: "component forwarding props by spread stays allowed",
            filename: "src/features/lab/value-chart.tsx",
            code: `export function LabValueChartReadout(props: { class?: string }) {\nreturn <div {...props} />\n}`,
        },
        {
            name: "route component typed with RouteProps is skipped",
            filename: "src/routes/projects/[slug].tsx",
            code: `import type { RouteProps } from "@solidjs/router"\nexport default function ProjectRoute(props: RouteProps<typeof route>) {\nreturn <article />\n}`,
        },
        {
            name: "local alias whose body includes children stays allowed",
            filename: "src/features/lab/readout.tsx",
            code: `type ReadoutProps = { format: (amount: number) => string; children?: string }\nexport function Readout(props: ReadoutProps) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "local alias through a VoidProps wrapper stays allowed",
            filename: "src/features/lab/readout.tsx",
            code: `import type { VoidProps } from "solid-js"\ntype ReadoutProps = { format: (amount: number) => string }\nexport function Readout(props: VoidProps<ReadoutProps>) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "local alias wrapped in VoidProps stays allowed",
            filename: "src/features/lab/readout.tsx",
            code: `import type { VoidProps } from "solid-js"\ntype ReadoutProps = VoidProps<{ format: (amount: number) => string }>\nexport function Readout(props: ReadoutProps) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "local alias whose body is an intersection stays outside scope",
            filename: "src/features/lab/readout.tsx",
            code: `type ReadoutProps = { format: (amount: number) => string } & { tone?: "plain" }\nexport function Readout(props: ReadoutProps) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "spec files are skipped",
            filename: "src/features/lab/value-chart.browser.spec.tsx",
            code: `export function LabValueChartReadout(props: { format: (amount: number) => string }) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "files outside src are skipped",
            filename: "scripts/readout.tsx",
            code: `export function Readout(props: { format: (amount: number) => string }) {\nreturn <p>{props.format(100)}</p>\n}`,
        },
        {
            name: "non-component helpers stay outside scope",
            filename: "src/features/lab/format.tsx",
            code: `export function formatReadout(props: { format: (amount: number) => string }) {\nreturn props.format(100)\n}`,
        },
    ],
    invalid: [
        {
            name: "LabValueChartReadout without VoidProps before the #104 fix",
            filename: "src/features/lab/value-chart.tsx",
            code: `export function LabValueChartReadout(props: { format: (amount: number) => string }) {\nreturn <p>{props.format(100)}</p>\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "local component with inline props type",
            filename: "src/pattern/code-block.tsx",
            code: `function CodeBlockActions(props: { floating: boolean }) {\nreturn <div />\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "multiline inline props type",
            filename: "src/features/ds/tokens-section.tsx",
            code: `function TokenSwatches(props: {\n tokens: readonly { name: string }[]\n columns?: "three" | "four"\n}) {\nreturn <div />\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "local type alias whose body is a type literal",
            filename: "src/features/lab/readout.tsx",
            code: `type ReadoutProps = { format: (amount: number) => string }\nexport function Readout(props: ReadoutProps) {\nreturn <p>{props.format(100)}</p>\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "exported local type alias whose body is a type literal",
            filename: "src/features/lab/readout.tsx",
            code: `export type ReadoutProps = { format: (amount: number) => string }\nexport function Readout(props: ReadoutProps) {\nreturn <p>{props.format(100)}</p>\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "arrow component with bare props type",
            filename: "src/features/lab/readout.tsx",
            code: `export const Readout = (props: { format: (amount: number) => string }) => {\nreturn <p>{props.format(100)}</p>\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
        {
            name: "props type with non-children member only",
            filename: "src/features/ds/docs-sections.tsx",
            code: `export function DsDocsSections(props: { docs: string }) {\nreturn <div>{props.docs}</div>\n}`,
            errors: [{ messageId: "dataOnlyVoidProps" }],
        },
    ],
})
