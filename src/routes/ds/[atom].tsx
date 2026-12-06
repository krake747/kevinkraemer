import { sectionTrail } from "@core/site/urls"
import { resolveDsAtom, type DsAtom } from "@features/ds/atoms"
import { DsDocsSections } from "@features/ds/docs-sections"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { BreadcrumbSchema, Seo } from "@pattern/seo"
import { StackRow } from "@pattern/stack"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Meta } from "@solidjs/meta"
import { type RouteProps } from "@solidjs/router"
import { defineFileRoute } from "@solidjs/router/fs"
import { httpStatus } from "@solidjs/web"
import { Show, createMemo } from "solid-js"

export const route = defineFileRoute("/ds/:atom")

function DsAtomNotFoundPage() {
    httpStatus(404)

    return (
        <PageColumn>
            <Seo title="That part is missing" description="There is no site part by that name." />
            <Meta name="robots" content="noindex, nofollow" />
            <header>
                <TerminalCommandHeader command="cat missing.tsx" class="mb-4" />
                <PageHeaderTitle>That part is missing</PageHeaderTitle>
            </header>
            <ReturnToRegister href="/ds" class="mt-6">
                Back to all parts
            </ReturnToRegister>
        </PageColumn>
    )
}

export default function DsAtomRoute(props: RouteProps<typeof route>) {
    const atom = createMemo((): DsAtom | undefined => resolveDsAtom(props.params.atom))

    return (
        <Show when={atom()} fallback={<DsAtomNotFoundPage />} keyed>
            {(dsAtom) => {
                const Body = dsAtom.Body
                return (
                    <PageColumn>
                        <Seo
                            title={`${dsAtom.title} · Site parts`}
                            description={
                                dsAtom.docs
                                    ? dsAtom.docs.usage
                                    : `${dsAtom.title}, one of the small parts this site is built from.`
                            }
                            path={`/ds/${dsAtom.id}`}
                        />
                        <BreadcrumbSchema trail={sectionTrail("Site parts", "/ds", dsAtom.title)} />
                        <header class="animate-rise">
                            <TerminalCommandHeader command={`cat ${dsAtom.file.split("/").pop()}`} class="mb-4" />
                            <PageHeaderTitle>{dsAtom.title}</PageHeaderTitle>
                            <p class="mt-2 font-mono text-xs text-stone-600 dark:text-stone-400">{dsAtom.file}</p>
                        </header>
                        <StackRow size="spacious" class="mt-8 flex min-h-[46vh] flex-col justify-center bg-kk-stage">
                            <div class="mx-auto w-full max-w-prose">
                                <Body />
                            </div>
                        </StackRow>
                        <Show when={dsAtom.docs}>
                            {(docs) => (
                                <div class="mt-12 flex flex-col gap-12">
                                    <DsDocsSections docs={docs()} />
                                </div>
                            )}
                        </Show>
                        <ReturnToRegister href="/ds" class="mt-6">
                            Back to all parts
                        </ReturnToRegister>
                    </PageColumn>
                )
            }}
        </Show>
    )
}
