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
        name: "Prospect Theory Playground",
        tagline: "Three sliders and one curve about gains, losses, and why losses loom larger.",
        href: "/labs/prospect-theory",
        minutes: 5,
        figure: { value: "2.25×", label: "losses loom larger · 1992" },
    },
]
