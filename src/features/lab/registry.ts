export type LabEntry = {
    id: string
    name: string
    tagline: string
    href: string
    minutes: number
    figure: {
        value: string
        label: string
    }
}

export const LABS: Array<LabEntry> = [
    {
        id: "prospect-theory",
        name: "Prospect Theory",
        tagline: "Place the bets: losses loom 2.25×.",
        href: "/labs/prospect-theory",
        minutes: 5,
        figure: { value: "2.25×", label: "losses loom larger · 1992" },
    },
    {
        id: "narrow-framing",
        name: "Narrow Framing",
        tagline: "Split the bundle: F pays €100 more in both states.",
        href: "/labs/narrow-framing",
        minutes: 5,
        figure: { value: "+€100", label: "the broad frame, in both states" },
    },
    {
        id: "price-paths",
        name: "Price Paths",
        tagline: "Drag the path: same +10% close, different ride.",
        href: "/labs/price-paths",
        minutes: 5,
        figure: { value: "+10%", label: "same close, different path" },
    },
]
