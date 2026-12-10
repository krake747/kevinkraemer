export type FramePick = "sure" | "gamble"

export type FrameBundle = {
    win: number
    lose: number
}

type FrameLeg = {
    win: number
    lose: number
}

const FIRST_LEGS: Record<FramePick, FrameLeg> = {
    sure: { win: 2400, lose: 2400 },
    gamble: { win: 10000, lose: 0 },
}

const SECOND_LEGS: Record<FramePick, FrameLeg> = {
    sure: { win: -7500, lose: -7500 },
    gamble: { win: 0, lose: -10000 },
}

export function combineBundle(first: FramePick, second: FramePick): FrameBundle {
    const firstLeg = FIRST_LEGS[first]
    const secondLeg = SECOND_LEGS[second]

    return { win: firstLeg.win + secondLeg.win, lose: firstLeg.lose + secondLeg.lose }
}

export function bundleGap(bundle: FrameBundle, other: FrameBundle): FrameBundle {
    return { win: other.win - bundle.win, lose: other.lose - bundle.lose }
}

export const NARROW_BUNDLE: FrameBundle = combineBundle("sure", "gamble")

export const BROAD_BUNDLE: FrameBundle = combineBundle("gamble", "sure")

export function sameBundle(first: FrameBundle, second: FrameBundle): boolean {
    return first.win === second.win && first.lose === second.lose
}
