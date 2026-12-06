import { anchor } from "@ui/anchor"
import { badge } from "@ui/badge"
import { button } from "@ui/button"
import { chip } from "@ui/chip"
import { getSchema } from "cva/tools"

export const ANCHOR_VARIANTS = getSchema(anchor).variant.values

export const BUTTON_VARIANTS = getSchema(button).variant.values

export const BADGE_VARIANTS = getSchema(badge).variant.values

export const CHIP_SELECTED = getSchema(chip).selected.values
