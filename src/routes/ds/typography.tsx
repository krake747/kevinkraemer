import { sectionTrail } from "@core/site/urls"
import { DsDocsSections } from "@features/ds/docs-sections"
import { DsTokensSection } from "@features/ds/tokens-section"
import { DS_TYPOGRAPHY_DOCS } from "@features/ds/typography-docs"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { StackRow } from "@pattern/stack"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function DsTypographyRoute() {
    return (
        <PageColumn>
            <Seo
                title="Typography · Site parts"
                description="The two faces and three sizes behind every word."
                path="/ds/typography"
            />
            <BreadcrumbSchema trail={sectionTrail("Site parts", "/ds", "Typography")} />
            <header class="animate-rise">
                <TerminalCommandHeader command="cat typography.tsx" class="mb-4" />
                <PageHeaderTitle>Typography</PageHeaderTitle>
                <p class="mt-2 font-mono text-xs text-stone-600 dark:text-stone-400">src/app.css</p>
            </header>
            <StackRow size="spacious" class="mt-8 flex min-h-[46vh] flex-col justify-center bg-kk-stage">
                <div class="mx-auto w-full max-w-prose">
                    <DsTokensSection section="typography" />
                </div>
            </StackRow>
            <div class="mt-12 flex flex-col gap-12">
                <DsDocsSections docs={DS_TYPOGRAPHY_DOCS} />
            </div>
            <ReturnToRegister href="/ds" class="mt-6">
                Back to all parts
            </ReturnToRegister>
        </PageColumn>
    )
}
