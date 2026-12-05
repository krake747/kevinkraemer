import { anchor } from "@ui/anchor"
import { badge } from "@ui/badge"
import { button } from "@ui/button"
import { chip } from "@ui/chip"
import { getSchema } from "cva/tools"

export const ANCHOR_VARIANTS = getSchema(anchor).variant.values

export const BUTTON_INTENTS = getSchema(button).intent.values

export const BADGE_TONES = getSchema(badge).tone.values

export const CHIP_SELECTED = getSchema(chip).selected.values
