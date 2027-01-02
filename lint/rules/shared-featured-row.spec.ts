import { RuleTester } from "vite-plus/lint/plugins-dev"
import { describe, it } from "vite-plus/test"

import { sharedFeaturedRow } from "./shared-featured-row.js"

RuleTester.describe = describe
RuleTester.it = it

const tester = new RuleTester({
    languageOptions: { parserOptions: { lang: "tsx" } },
})

tester.run("kk/shared-featured-row", sharedFeaturedRow, {
    valid: [
        {
            name: "the shared pattern owns the featured row classes",
            filename: "src/pattern/register.tsx",
            code: `export function FeaturedRow() {
    return <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12" />
}`,
        },
        {
            name: "migrated lab list composes the shared row",
            filename: "src/features/lab/list.tsx",
            code: `import { FeaturedRow } from "@pattern/register"
export function LabList() {
    return <ul><FeaturedRow href="/labs/a" title="A" meta={["live"]} tagline="A lab." /></ul>
}`,
        },
        {
            name: "migrated project list composes the shared row",
            filename: "src/features/project/list.tsx",
            code: `import { FeaturedRow } from "@pattern/register"
export function ProjectList() {
    return <ul><FeaturedRow href="/projects/a" title="A" meta={["Live"]} tagline="A project." /></ul>
}`,
        },
        {
            name: "specs may describe the row classes",
            filename: "src/features/lab/list.browser.spec.tsx",
            code: `const className = "group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12"`,
        },
        {
            name: "unrelated ruled rows stay allowed",
            filename: "src/features/project/list.tsx",
            code: `export function CompactProjectRow() {
    return <li class="border-t border-kk-line/80"><a href="/projects/alpha" /></li>
}`,
        },
    ],
    invalid: [
        {
            name: "historical lab list row on main",
            filename: "src/features/lab/list.tsx",
            code: `export function LabList(props: { labs: Array<{ href: string; name: string; tagline: string }> }) {
    return (
        <ul class="m-0 flex list-none flex-col p-0">
            <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
                <div class="flex flex-col gap-4 md:w-60 md:shrink-0" />
                <div class="flex flex-col gap-4 md:min-w-0 md:flex-1" />
            </li>
        </ul>
    )
}`,
            errors: [{ messageId: "handRolled" }],
        },
        {
            name: "historical featured project row on main",
            filename: "src/features/project/list.tsx",
            code: `function FeaturedProject(props: { project: { id: string; name: string; tagline: string } }) {
    return (
        <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12">
            <div class="flex flex-col gap-4 md:w-60 md:shrink-0" />
            <div class="flex flex-col gap-4 md:min-w-0 md:flex-1" />
        </li>
    )
}`,
            errors: [{ messageId: "handRolled" }],
        },
        {
            name: "featured row markup outside the shared pattern",
            filename: "src/features/other/list.tsx",
            code: `export function OtherList() {
    return <li class="group relative flex flex-col gap-6 border-t border-kk-line/80 py-10 md:flex-row md:gap-12" />
}`,
            errors: [{ messageId: "handRolled" }],
        },
    ],
})
