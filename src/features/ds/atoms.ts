import { DsAnchorBody } from "@features/ds/anchor-body"
import { DsBadgeBody } from "@features/ds/badge-body"
import { DS_BADGE_DOCS } from "@features/ds/badge-docs"
import { DsButtonBody } from "@features/ds/button-body"
import { DS_BUTTON_DOCS, type DsAtomDocs } from "@features/ds/button-docs"
import { DsCodeBlockBody } from "@features/ds/code-block-body"
import { DsCodeBody } from "@features/ds/code-body"
import { DsInputBody } from "@features/ds/input-body"
import { DS_INPUT_DOCS } from "@features/ds/input-docs"
import { DsKbdBody } from "@features/ds/kbd-body"
import { DS_KBD_DOCS } from "@features/ds/kbd-docs"
import { DsToggleBody } from "@features/ds/toggle-body"
import { DS_TOGGLE_DOCS } from "@features/ds/toggle-docs"
import { ANCHOR_VARIANTS, BADGE_VARIANTS, BUTTON_VARIANTS } from "@features/ds/variants"
import type { Component } from "solid-js"

export type DsAtom = {
    id: string
    title: string
    file: string
    blurb: string
    Body: Component
    docs?: DsAtomDocs
}

export const DS_ATOMS: DsAtom[] = [
    {
        id: "anchor",
        title: "Link",
        file: "src/ui/anchor.tsx",
        blurb: `${ANCHOR_VARIANTS.length} looks`,
        Body: DsAnchorBody,
    },
    {
        id: "button",
        title: "Button",
        file: "src/ui/button.tsx",
        blurb: `${BUTTON_VARIANTS.length} looks`,
        Body: DsButtonBody,
        docs: DS_BUTTON_DOCS,
    },
    {
        id: "badge",
        title: "Badge",
        file: "src/ui/badge.tsx",
        blurb: `${BADGE_VARIANTS.length} looks and links`,
        Body: DsBadgeBody,
        docs: DS_BADGE_DOCS,
    },
    {
        id: "toggle",
        title: "Toggle",
        file: "src/ui/toggle.tsx",
        blurb: "on-off filters",
        Body: DsToggleBody,
        docs: DS_TOGGLE_DOCS,
    },
    {
        id: "input",
        title: "Input",
        file: "src/ui/input.tsx",
        blurb: "text field",
        Body: DsInputBody,
        docs: DS_INPUT_DOCS,
    },
    {
        id: "code",
        title: "Code",
        file: "src/ui/inline-code.tsx",
        blurb: "code in a sentence",
        Body: DsCodeBody,
    },
    {
        id: "kbd",
        title: "Kbd",
        file: "src/ui/kbd.tsx",
        blurb: "keyboard keys",
        Body: DsKbdBody,
        docs: DS_KBD_DOCS,
    },
    {
        id: "code-block",
        title: "Code block",
        file: "src/pattern/code-block.tsx",
        blurb: "labeled code samples",
        Body: DsCodeBlockBody,
    },
]

export function resolveDsAtom(id: string): DsAtom | undefined {
    return DS_ATOMS.find((atom) => atom.id === id)
}
