import { sectionTrail } from "@core/site/urls"
import { DsDocsSections } from "@features/ds/docs-sections"
import { DS_SURFACES_DOCS } from "@features/ds/surfaces-docs"
import { DsTokensSection } from "@features/ds/tokens-section"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { StackRow } from "@pattern/stack"
import { TerminalCommandHeader } from "@pattern/terminal"

export default function DsSurfacesRoute() {
    return (
        <PageColumn>
            <Seo
                title="Surfaces · Site parts"
                description="The grounds, panels, tints, and hairlines."
                path="/ds/surfaces"
            />
            <BreadcrumbSchema trail={sectionTrail("Site parts", "/ds", "Surfaces")} />
            <header class="animate-rise">
                <TerminalCommandHeader command="cat surfaces.tsx" class="mb-4" />
                <PageHeaderTitle>Surfaces</PageHeaderTitle>
                <p class="mt-2 font-mono text-xs text-stone-600 dark:text-stone-400">src/app.css</p>
            </header>
            <StackRow size="spacious" class="mt-8 flex min-h-[46vh] flex-col justify-center bg-kk-stage">
                <div class="mx-auto w-full max-w-prose">
                    <DsTokensSection section="surfaces" />
                </div>
            </StackRow>
            <div class="mt-12 flex flex-col gap-12">
                <DsDocsSections docs={DS_SURFACES_DOCS} />
            </div>
            <ReturnToRegister href="/ds" class="mt-6">
                Back to all parts
            </ReturnToRegister>
        </PageColumn>
    )
}
