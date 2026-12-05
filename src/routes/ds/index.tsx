import { DS_ATOMS } from "@features/ds/atoms"
import { DsTokensSection } from "@features/ds/tokens-section"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { RegisterRow, RegisterRowDescription, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import { Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import { For } from "solid-js"

export default function DsIndexRoute() {
    return (
        <PageColumn>
            <header class="animate-rise">
                <TerminalCommandHeader command="ls ~/ds" class="mb-4" />
                <PageHeaderTitle>Design system.</PageHeaderTitle>
            </header>
            <Seo
                title="DS: the design system"
                description="The living atoms of this site: surfaces, links, buttons, badges, chips, inputs, and code, rendered with production styles."
                path="/ds"
            />
            <div class="mt-8 flex flex-col gap-12">
                <DsTokensSection />
                <div class="flex flex-col gap-2">
                    <For each={DS_ATOMS}>
                        {(atom) => (
                            <RegisterRow href={`/ds/${atom.id}`}>
                                <RegisterRowTitle>{atom.title}</RegisterRowTitle>
                                <RegisterRowDescription>{atom.blurb}</RegisterRowDescription>
                                <RegisterRowMeta>{atom.file}</RegisterRowMeta>
                            </RegisterRow>
                        )}
                    </For>
                </div>
            </div>
        </PageColumn>
    )
}
