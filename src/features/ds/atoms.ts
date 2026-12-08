import { DsAnchorBody } from "@features/ds/anchor-body"
import { DS_ANCHOR_DOCS } from "@features/ds/anchor-docs"
import { DsBadgeBody } from "@features/ds/badge-body"
import { DS_BADGE_DOCS } from "@features/ds/badge-docs"
import { DsButtonBody } from "@features/ds/button-body"
import { DS_BUTTON_DOCS, type DsAtomDocs } from "@features/ds/button-docs"
import { DsCodeBlockBody } from "@features/ds/code-block-body"
import { DS_CODE_BLOCK_DOCS } from "@features/ds/code-block-docs"
import { DsCodeBody } from "@features/ds/code-body"
import { DS_CODE_DOCS } from "@features/ds/code-docs"
import { DsCommandBody } from "@features/ds/command-body"
import { DS_COMMAND_DOCS } from "@features/ds/command-docs"
import { DsDecorMarkBody } from "@features/ds/decor-mark-body"
import { DS_DECOR_MARK_DOCS } from "@features/ds/decor-mark-docs"
import { DsIconBody } from "@features/ds/icon-body"
import { DS_ICON_DOCS } from "@features/ds/icon-docs"
import { DsInputBody } from "@features/ds/input-body"
import { DS_INPUT_DOCS } from "@features/ds/input-docs"
import { DsKbdBody } from "@features/ds/kbd-body"
import { DS_KBD_DOCS } from "@features/ds/kbd-docs"
import { DsSliderBody } from "@features/ds/slider-body"
import { DS_SLIDER_DOCS } from "@features/ds/slider-docs"
import { DsToggleBody } from "@features/ds/toggle-body"
import { DS_TOGGLE_DOCS } from "@features/ds/toggle-docs"
import type { Component } from "solid-js"

export type DsAtom = {
    id: string
    title: string
    file: string
    Body: Component
    docs?: DsAtomDocs
}

export const DS_ATOMS: DsAtom[] = [
    {
        id: "badge",
        title: "Badge",
        file: "src/ui/badge.tsx",
        Body: DsBadgeBody,
        docs: DS_BADGE_DOCS,
    },
    {
        id: "button",
        title: "Button",
        file: "src/ui/button.tsx",
        Body: DsButtonBody,
        docs: DS_BUTTON_DOCS,
    },
    {
        id: "code",
        title: "Code",
        file: "src/ui/inline-code.tsx",
        Body: DsCodeBody,
        docs: DS_CODE_DOCS,
    },
    {
        id: "command",
        title: "Command",
        file: "src/ui/command.tsx",
        Body: DsCommandBody,
        docs: DS_COMMAND_DOCS,
    },
    {
        id: "decor-mark",
        title: "Decor mark",
        file: "src/ui/decor-mark.tsx",
        Body: DsDecorMarkBody,
        docs: DS_DECOR_MARK_DOCS,
    },
    {
        id: "code-block",
        title: "Code block",
        file: "src/pattern/code-block.tsx",
        Body: DsCodeBlockBody,
        docs: DS_CODE_BLOCK_DOCS,
    },
    {
        id: "icon",
        title: "Icon",
        file: "src/ui/icon.tsx",
        Body: DsIconBody,
        docs: DS_ICON_DOCS,
    },
    {
        id: "kbd",
        title: "Keyboard key",
        file: "src/ui/kbd.tsx",
        Body: DsKbdBody,
        docs: DS_KBD_DOCS,
    },
    {
        id: "anchor",
        title: "Link",
        file: "src/ui/anchor.tsx",
        Body: DsAnchorBody,
        docs: DS_ANCHOR_DOCS,
    },
    {
        id: "input",
        title: "Text field",
        file: "src/ui/input.tsx",
        Body: DsInputBody,
        docs: DS_INPUT_DOCS,
    },
    {
        id: "slider",
        title: "Slider",
        file: "src/ui/slider.tsx",
        Body: DsSliderBody,
        docs: DS_SLIDER_DOCS,
    },
    {
        id: "toggle",
        title: "Toggle",
        file: "src/ui/toggle.tsx",
        Body: DsToggleBody,
        docs: DS_TOGGLE_DOCS,
    },
]

export function resolveDsAtom(id: string): DsAtom | undefined {
    return DS_ATOMS.find((atom) => atom.id === id)
}
