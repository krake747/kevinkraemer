import { DsAnchorBody } from "@features/ds/anchor-body"
import { DsBadgeBody } from "@features/ds/badge-body"
import { DsButtonBody } from "@features/ds/button-body"
import { DS_BUTTON_DOCS, type DsAtomDocs } from "@features/ds/button-docs"
import { DsChipBody } from "@features/ds/chip-body"
import { DsCodeBlockBody } from "@features/ds/code-block-body"
import { DsCodeBody } from "@features/ds/code-body"
import { DsInputBody } from "@features/ds/input-body"
import { ANCHOR_VARIANTS, BADGE_TONES, BUTTON_VARIANTS } from "@features/ds/variants"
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
        title: "Anchor",
        file: "src/ui/anchor.tsx",
        blurb: `${ANCHOR_VARIANTS.length} variants · every link on the site`,
        Body: DsAnchorBody,
    },
    {
        id: "button",
        title: "Button",
        file: "src/ui/button.tsx",
        blurb: `${BUTTON_VARIANTS.length} variants · actions, never navigation`,
        Body: DsButtonBody,
        docs: DS_BUTTON_DOCS,
    },
    {
        id: "badge",
        title: "Badge",
        file: "src/ui/badge.tsx",
        blurb: `${BADGE_TONES.length} tones + interactive · labels`,
        Body: DsBadgeBody,
    },
    {
        id: "chip",
        title: "Chip",
        file: "src/ui/chip.tsx",
        blurb: "filter state · aria-pressed toggles",
        Body: DsChipBody,
    },
    {
        id: "input",
        title: "Input",
        file: "src/ui/input.tsx",
        blurb: "framed label · the only text field",
        Body: DsInputBody,
    },
    {
        id: "code",
        title: "Code",
        file: "src/ui/inline-code.tsx",
        blurb: "inline code + kbd · the palette hint",
        Body: DsCodeBody,
    },
    {
        id: "code-block",
        title: "Code Block",
        file: "src/pattern/code-block.tsx",
        blurb: "titled panels · line numbers, wrap, copy",
        Body: DsCodeBlockBody,
    },
]

export function resolveDsAtom(id: string): DsAtom | undefined {
    return DS_ATOMS.find((atom) => atom.id === id)
}
