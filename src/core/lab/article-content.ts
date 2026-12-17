export type LabInline = string | { sub: string } | { link: string; text: string }

export type LabBlock = { kind: "paragraph"; parts: LabInline[] } | { kind: "item"; parts: LabInline[] }

type LabArticleSection = {
    heading: string
    blocks: Record<string, LabBlock>
    blocksAfterDemo?: Record<string, LabBlock>
}

type LabSummary = { name: string; tagline: string; href: string }

export function labsText(labs: readonly LabSummary[]): string {
    return [LABS_TITLE, ...labs.map((lab) => `${lab.name} (${lab.href})\n\n${lab.tagline}`)].join("\n\n")
}

const paragraph = (...parts: LabInline[]): LabBlock => ({ kind: "paragraph", parts })
const item = (...parts: LabInline[]): LabBlock => ({ kind: "item", parts })

export const PROSPECT_THEORY_TITLE = "Prospect Theory"

export const LABS_TITLE = "Labs"

export const prospectTheorySections = {
    why: {
        heading: "why I built this",
        blocks: {
            b0: paragraph(
                "At university I joined the experimental finance labs. You went into the lab without knowing what the experiment would be. You made your choices, and the professors and PhD students later used the results in their papers. I enjoyed them a lot.",
            ),
            b1: paragraph("I like behavioural finance because it teaches people about their own decisions."),
            b2: paragraph("This small lab is my version of those rooms, so you can try it yourself."),
        },
    },
    what: {
        heading: "what prospect theory says",
        blocks: {
            b0: paragraph("Why do people choose the sure thing with gains, and take risks with losses?"),
            b1: paragraph(
                "Daniel Kahneman and Amos Tversky published prospect theory in 1979 to answer it. It explains choices that expected utility could not explain.",
            ),
            b2: item("People treat gains and losses differently."),
            b3: item("The same facts lead to different choices when they are framed differently."),
            b4: item("People judge gains and losses against a reference point."),
            b5: paragraph(
                "A prospect is a choice with several possible outcomes, x",
                { sub: "1" },
                " to x",
                { sub: "n" },
                ". Each outcome x",
                { sub: "i" },
                " has a probability, p",
                { sub: "i" },
                ". Its value is the weighted sum.",
            ),
            b6: item("V: how much the prospect is worth to the person making it."),
            b7: item(
                "x",
                { sub: "i" },
                ": one outcome, counted as a gain or a loss from the reference point, not from total wealth.",
            ),
            b8: item("p", { sub: "i" }, ": the actual chance that outcome x", { sub: "i" }, " happens."),
            b9: item(
                "v(x",
                { sub: "i" },
                "): what the gain or loss x",
                { sub: "i" },
                " feels like. The curve below draws this.",
            ),
            b10: item(
                "\u03c0(p",
                { sub: "i" },
                "): the weight people give to probability p",
                { sub: "i" },
                ". They give small chances more weight than the numbers say, and medium to large chances less.",
            ),
        },
    },
    loss: {
        heading: "loss aversion",
        blocks: {
            b0: paragraph(
                "A loss hurts more than a gain of the same size feels good. The 1992 estimate puts the ratio near 2.25. The two questions below let you try it yourself.",
            ),
        },
        blocksAfterDemo: {
            b0: paragraph(
                "Loss aversion was the part that opened my eyes. It also helped me understand how to deal with losses in general.",
            ),
        },
    },
    curve: {
        heading: "the curve, your settings",
        blocks: {
            b0: paragraph(
                "Three numbers shape this curve. Alpha bends the gains side, beta bends the losses side, and loss aversion decides how much steeper the losses side is. That 2.25 above is where the loss aversion slider starts.",
            ),
            b1: paragraph(
                "The dashed line is the 1992 estimate. Drag the sliders or move your pointer over the chart. The solid line follows the sliders. The number below shows the gain that feels the same as a loss of \u20ac100.",
            ),
        },
    },
    reference: {
        heading: "reference points and framing",
        blocks: {
            b0: paragraph(
                "The list at the top named three ideas, and the first leads to loss aversion. The other two are here: the point you judge against, and the words around it.",
            ),
            b1: paragraph(
                "A reference point is what you compare an outcome with. Anything above it counts as a gain, and anything below it as a loss.",
            ),
            b2: paragraph(
                "A \u20ac1,000 bonus feels like a gain when \u20ac500 was expected, and like a loss when \u20ac2,000 was expected. The slider below moves that expectation.",
            ),
        },
        blocksAfterDemo: {
            b0: paragraph("The same holds for words: wording changes choices when the numbers stay the same."),
        },
    },
    whyItMatters: {
        heading: "why it matters",
        blocks: {
            b0: paragraph("The comparison changes how you judge an outcome."),
            b1: paragraph(
                "Investors make these comparisons too. They judge returns against what they expected, past results, or a benchmark. A loss can weigh more than a gain of the same size, so how a financial professional presents performance and risk can shape how clients understand an investment.",
            ),
            b2: paragraph(
                "Software developers make choices about how those numbers appear. A chart, label, or comparison can shape how someone reads a result. Showing what the numbers are compared with gives people more context to make a decision.",
            ),
        },
    },
    sources: {
        heading: "sources",
        blocks: {
            b0: paragraph(
                "For an introduction, read Daniel Kahneman's ",
                { link: "https://en.wikipedia.org/wiki/Thinking,_Fast_and_Slow", text: "Thinking, Fast and Slow" },
                ". For the original research, see Kahneman and Tversky 1979 (",
                { link: "https://doi.org/10.2307/1914185", text: "Econometrica 47(2):263-291" },
                ") and Tversky and Kahneman 1992 (",
                { link: "https://doi.org/10.1007/BF00122574", text: "Journal of Risk and Uncertainty 5(4):297-323" },
                ").",
            ),
        },
    },
} satisfies Record<string, LabArticleSection>

function inlineText(part: LabInline): string {
    if (typeof part === "string") {
        return part
    }
    if ("sub" in part) {
        return part.sub
    }

    return part.text
}

function blockText(block: LabBlock): string {
    const text = block.parts.map(inlineText).join("")
    if (block.kind === "item") {
        return `- ${text}`
    }

    return text
}

function labSectionText(section: LabArticleSection): string {
    return [
        section.heading,
        ...Object.values(section.blocks).map(blockText),
        ...Object.values(section.blocksAfterDemo ?? {}).map(blockText),
    ].join("\n\n")
}

export function prospectTheoryText(): string {
    const sections = prospectTheorySections

    return [
        PROSPECT_THEORY_TITLE,
        labSectionText(sections.why),
        labSectionText(sections.what),
        labSectionText(sections.loss),
        labSectionText(sections.curve),
        labSectionText(sections.reference),
        labSectionText(sections.whyItMatters),
        labSectionText(sections.sources),
    ].join("\n\n")
}
