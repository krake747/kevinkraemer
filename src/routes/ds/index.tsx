import { DS_ATOMS } from "@features/ds/atoms"
import { DsInstallSection } from "@features/ds/install-section"
import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { RegisterRow, RegisterRowMeta, RegisterRowTitle } from "@pattern/register"
import { Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import type { ComponentProps } from "@solidjs/web"
import { cx } from "@ui/cva.config"
import { For, omit, type ParentProps } from "solid-js"

const UI_ATOMS = DS_ATOMS.filter((atom) => atom.file.startsWith("src/ui/"))
const PATTERN_ATOMS = DS_ATOMS.filter((atom) => atom.file.startsWith("src/pattern/"))

const FOUNDATIONS = [
    { id: "color", title: "Color", file: "src/app.css" },
    { id: "typography", title: "Typography", file: "src/app.css" },
    { id: "surfaces", title: "Surfaces", file: "src/app.css" },
] as const

function DsAtomGroup(
    props: ParentProps<{ atoms: readonly { id: string; title: string; file: string }[]; class?: string }>,
) {
    return (
        <section class={cx("flex flex-col gap-2", props.class)}>
            {props.children}
            <For each={props.atoms}>
                {(atom) => (
                    <RegisterRow href={`/ds/${atom.id}`}>
                        <RegisterRowTitle>{atom.title}</RegisterRowTitle>
                        <RegisterRowMeta>{atom.file}</RegisterRowMeta>
                    </RegisterRow>
                )}
            </For>
        </section>
    )
}

function DsAtomGroupLabel(props: ComponentProps<"p">) {
    const rest = omit(props, "class", "children")

    return (
        <p {...rest} class={cx("font-mono text-xs text-stone-600 dark:text-stone-400", props.class)}>
            {props.children}
        </p>
    )
}

export default function DsIndexRoute() {
    return (
        <PageColumn>
            <header class="animate-rise">
                <TerminalCommandHeader command="ls ~/ds" class="mb-4" />
                <PageHeaderTitle>How this site is built.</PageHeaderTitle>
            </header>
            <Seo
                title="How this site is built"
                description="The parts behind this site, shown as they look on the page."
                path="/ds"
            />
            <div class="mt-8 flex flex-col gap-12">
                <DsInstallSection />
                <DsAtomGroup atoms={FOUNDATIONS}>
                    <DsAtomGroupLabel>foundations</DsAtomGroupLabel>
                </DsAtomGroup>
                <DsAtomGroup atoms={UI_ATOMS}>
                    <DsAtomGroupLabel>src/ui</DsAtomGroupLabel>
                </DsAtomGroup>
                <DsAtomGroup atoms={PATTERN_ATOMS}>
                    <DsAtomGroupLabel>src/pattern</DsAtomGroupLabel>
                </DsAtomGroup>
            </div>
        </PageColumn>
    )
}
