import { sectionTrail } from "@core/site/urls"
import { DS_COLOR_DOCS } from "@features/ds/color-docs"
import { DsDocsSections } from "@features/ds/docs-sections"
import { DsTokensSection } from "@features/ds/tokens-section"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { StackRow } from "@pattern/stack"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function DsColorRoute() {
    return (
        <PageColumn>
            <Seo
                title="Color · Site parts"
                description="The hues of this site and what each one is for."
                path="/ds/color"
            />
            <BreadcrumbSchema trail={sectionTrail("Site parts", "/ds", "Color")} />
            <header class="animate-rise">
                <TerminalCommandHeader command="cat color.tsx" class="mb-4" />
                <PageHeaderTitle>Color</PageHeaderTitle>
                <p class="mt-2 font-mono text-xs text-stone-600 dark:text-stone-400">src/app.css</p>
            </header>
            <StackRow size="spacious" class="mt-8 flex min-h-[46vh] flex-col justify-center bg-kk-stage">
                <div class="mx-auto w-full max-w-prose">
                    <DsTokensSection section="color" />
                </div>
            </StackRow>
            <div class="mt-12 flex flex-col gap-12">
                <DsDocsSections docs={DS_COLOR_DOCS} />
            </div>
            <ReturnToRegister href="/ds" class="mt-6">
                Back to all parts
            </ReturnToRegister>
        </PageColumn>
    )
}
