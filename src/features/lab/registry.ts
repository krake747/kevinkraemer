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
        tagline: "Place the bets that taught me losses count double.",
        href: "/labs/prospect-theory",
        minutes: 5,
        figure: { value: "2.25×", label: "losses loom larger · 1992" },
    },
    {
        id: "narrow-framing",
        name: "Narrow Framing",
        tagline: "Answer twice, then watch bundle E lose to bundle F.",
        href: "/labs/narrow-framing",
        minutes: 5,
        figure: { value: "+€100", label: "the broad frame, in both states" },
    },
    {
        id: "price-paths",
        name: "Price Paths",
        tagline: "Judge two Innsbruck rides that scored 1.55 against 0.40 on the same close.",
        href: "/labs/price-paths",
        minutes: 5,
        figure: { value: "+10%", label: "same close, different path" },
    },
]
