export type LabFigure = {
    value: string
    label: string
}

export type LabEntry = {
    id: string
    name: string
    tagline: string
    href: string
    minutes: number
    figure: LabFigure
}

export const LABS: Array<LabEntry> = [
    {
        id: "prospect-theory",
        name: "Prospect Theory",
        tagline: "Gains, losses and why losses feel larger.",
        href: "/labs/prospect-theory",
        minutes: 5,
        figure: { value: "2.25×", label: "losses loom larger · 1992" },
    },
    {
        id: "narrow-framing",
        name: "Narrow Framing",
        tagline: "Two small frames, one dominated bundle.",
        href: "/labs/narrow-framing",
        minutes: 5,
        figure: { value: "+€100", label: "the broad frame, in both states" },
    },
    {
        id: "price-paths",
        name: "Price Paths",
        tagline: "Same plus 10 percent, different ride.",
        href: "/labs/price-paths",
        minutes: 5,
        figure: { value: "+10%", label: "same close, different path" },
    },
]
