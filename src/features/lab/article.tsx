import { PRICE_PATH_KINK_PERIOD_2 } from "@core/lab/price-path"
import { LabDemoBet, LabDemoReference } from "@features/lab/demo"
import { renderMath } from "@features/lab/format"
import { LabNarrowFramingDemo } from "@features/lab/narrow-framing"
import { LabPricePathsDemo } from "@features/lab/price-paths"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { Anchor } from "@ui/anchor"

export function LabArticleWhy() {
    return (
        <DocumentSection aria-labelledby="lab-why-heading">
            <SectionHeading id="lab-why-heading">why I built this</SectionHeading>
            <DocumentSectionBody>
                <p>
                    At university I joined the experimental finance labs. You went into the lab without knowing what the
                    experiment would be. You made your choices, and the professors and PhD students later used the
                    results in their papers. I enjoyed them a lot.
                </p>
                <p>I like behavioural finance because it teaches people about their own decisions.</p>
                <p>These small labs are my version of those rooms, so you can try them yourself.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhat() {
    return (
        <DocumentSection aria-labelledby="lab-what-heading">
            <SectionHeading id="lab-what-heading">what prospect theory says</SectionHeading>
            <DocumentSectionBody>
                <p>Why do people choose the sure thing with gains, and take risks with losses?</p>
                <p>
                    Daniel Kahneman and Amos Tversky published prospect theory in 1979 to answer it. It explains choices
                    that expected utility could not explain.
                </p>
                <ul class="list-disc pl-5">
                    <li>People treat gains and losses differently.</li>
                    <li>The same facts lead to different choices when they are framed differently.</li>
                    <li>People judge gains and losses against a reference point.</li>
                </ul>
                <p>
                    A prospect is a choice with several possible outcomes, x<sub>1</sub> to x<sub>n</sub>. Each outcome
                    x<sub>i</sub> has a probability, p<sub>i</sub>. Its value is the weighted sum.
                </p>
                <div
                    class="text-stone-900 dark:text-stone-100"
                    innerHTML={renderMath("V = \\sum_{i=1}^n \\pi(p_i) v(x_i)", true)}
                />
                <ul class="list-disc pl-5">
                    <li>V: how much the prospect is worth to the person making it.</li>
                    <li>
                        x<sub>i</sub>: one outcome, counted as a gain or a loss from the reference point, not from total
                        wealth.
                    </li>
                    <li>
                        p<sub>i</sub>: the actual chance that outcome x<sub>i</sub> happens.
                    </li>
                    <li>
                        v(x<sub>i</sub>): what the gain or loss x<sub>i</sub> feels like. The curve below draws this.
                    </li>
                    <li>
                        π(p<sub>i</sub>): the weight people give to probability p<sub>i</sub>. They give small chances
                        more weight than the numbers say, and medium to large chances less.
                    </li>
                </ul>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleLoss() {
    return (
        <DocumentSection aria-labelledby="lab-loss-heading">
            <SectionHeading id="lab-loss-heading">loss aversion</SectionHeading>
            <DocumentSectionBody>
                <p>
                    A loss hurts more than a gain of the same size feels good. The 1992 estimate puts the ratio near
                    2.25. The two questions below let you try it yourself.
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabDemoBet />
            </div>
            <DocumentSectionBody class="mt-4">
                <p>
                    Loss aversion was the part that opened my eyes. It also helped me understand how to deal with losses
                    in general.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleReference() {
    return (
        <DocumentSection aria-labelledby="lab-reference-heading">
            <SectionHeading id="lab-reference-heading">reference points and framing</SectionHeading>
            <DocumentSectionBody>
                <p>
                    The list at the top named three ideas, and the first leads to loss aversion. The other two are here:
                    the point you judge against, and the words around it.
                </p>
                <p>
                    A reference point is what you compare an outcome with. Anything above it counts as a gain, and
                    anything below it as a loss.
                </p>
                <p>
                    A €1,000 bonus feels like a gain when €500 was expected, and like a loss when €2,000 was expected.
                    The slider below moves that expectation.
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabDemoReference />
            </div>
            <DocumentSectionBody class="mt-4">
                <p>The same holds for words: wording changes choices when the numbers stay the same.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhyItMatters() {
    return (
        <DocumentSection aria-labelledby="lab-why-it-matters-heading">
            <SectionHeading id="lab-why-it-matters-heading">why it matters</SectionHeading>
            <DocumentSectionBody>
                <p>The comparison changes how you judge an outcome.</p>
                <p>
                    Investors make these comparisons too. They judge returns against what they expected, past results,
                    or a benchmark. A loss can weigh more than a gain of the same size, so how a financial professional
                    presents performance and risk can shape how clients understand an investment.
                </p>
                <p>
                    Software developers make choices about how those numbers appear. A chart, label, or comparison can
                    shape how someone reads a result. Showing what the numbers are compared with gives people more
                    context to make a decision.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleFramingWhat() {
    return (
        <DocumentSection aria-labelledby="lab-framing-what-heading">
            <SectionHeading id="lab-framing-what-heading">what narrow framing is</SectionHeading>
            <DocumentSectionBody>
                <p>Why do two sensible answers add up to a bundle nobody wants?</p>
                <p>
                    People decide each question in its own small frame and never add the frames together. The first
                    question lives in one mental account, the second in another. Each answer looks right alone, and
                    their sum is dominated.
                </p>
                <p>
                    A broad frame decides both questions at once, as one combined lottery. The combined lottery is the
                    only thing that pays out, so it is the only thing worth choosing.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleFramingDemo() {
    return (
        <DocumentSection aria-labelledby="lab-framing-demo-heading">
            <SectionHeading id="lab-framing-demo-heading">two questions, then the bundle</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Answer each question on its own, then choose directly between the combined bundles. The direct pick
                    is the same choice, framed broadly.
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabNarrowFramingDemo />
            </div>
        </DocumentSection>
    )
}

export function LabArticleFramingBroad() {
    return (
        <DocumentSection aria-labelledby="lab-framing-broad-heading">
            <SectionHeading id="lab-framing-broad-heading">take a broad frame</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Bundle E is the sum of the two modal answers, and bundle F is the sum of the two rejects. Yet
                    everybody prefers F over E, since F pays €100 more in both states.
                </p>
                <p>
                    The same mistake scales up. Investors judge each stock in its own account instead of the portfolio
                    as one lottery, and they judge this month instead of the next ten years. A broad frame means
                    deciding on all assets together and on a horizon where short-term losses wash out.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleFramingWhyItMatters() {
    return (
        <DocumentSection aria-labelledby="lab-framing-why-it-matters-heading">
            <SectionHeading id="lab-framing-why-it-matters-heading">why frames matter</SectionHeading>
            <DocumentSectionBody>
                <p>
                    E is the stupid answer that two smart answers add up to. Nobody picks it on purpose. They pick it
                    one sensible question at a time.
                </p>
                <p>
                    The small version ships in software. A checkout that asks about each add-on separately gets
                    different answers than one that prices the bundle. The questions are the frame, and whoever orders
                    them chooses it.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleFramingSources() {
    return (
        <DocumentSection aria-labelledby="lab-framing-sources-heading">
            <SectionHeading id="lab-framing-sources-heading">sources</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Paul Samuelson stated the combined-lottery argument in 1963 (
                    <Anchor href="https://doi.org/10.2307/2550046">Scientia 98:108-122</Anchor>). Tversky and Kahneman
                    ran the two-question version as part of their framing work (
                    <Anchor href="https://doi.org/10.1126/science.7455683">Science 211(4481):453-458</Anchor>).
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePricePathsWhat() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-what-heading">
            <SectionHeading id="lab-price-paths-what-heading">what the two rides are</SectionHeading>
            <DocumentSectionBody>
                <p>The ending is identical. Nothing else about these two years is.</p>
                <p>
                    I built these rides in the spring of 2018, for a seminar with Michael Kirchler at Innsbruck. The job
                    was to manufacture two price paths with identical closes and opposite shapes, and the tuning took
                    far longer than the theory: nudge the drift, re-seed, re-plot, check the kink. The notebook that did
                    it is the one this lab is built from.
                </p>
                <p>
                    Both rides start at 61 and close the year at 67.1, plus 10.0 percent. The climb-first ride kinks up
                    to 79.31, plus 30.0 percent, after seven months, then fades. The dip-first ride kinks down to 42.7,
                    minus 30.0 percent, then recovers. The study designed the climb to peak at 80.97 and the dip to
                    trough at 41.96, with the shared second year troughing at 44.15. That year runs the dip-first shape
                    again, kinking to {PRICE_PATH_KINK_PERIOD_2}, and closes the two years at 73.81, plus 21.0 percent
                    overall.
                </p>
                <p>
                    Each leg is a random walk with drift, the workhorse model for price paths. The lab locks the kink
                    and the close to those values, so the contrast stays exact on every replay while the wiggles in
                    between stay random.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePricePathsDemo() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-demo-heading">
            <SectionHeading id="lab-price-paths-demo-heading">pick a ride, then pick a frame</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Pick the ride you would rather have held, then pick whether to judge that year alone or as one leg
                    of both years. The chart reveals both rides only after you pick, so the first answer stays yours.
                </p>
            </DocumentSectionBody>
            <div class="mt-6">
                <LabPricePathsDemo />
            </div>
        </DocumentSection>
    )
}

export function LabArticlePricePathsFrame() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-frame-heading">
            <SectionHeading id="lab-price-paths-frame-heading">judge the year or judge the total</SectionHeading>
            <DocumentSectionBody>
                <p>
                    A narrow frame scores the kink and the close as separate gains and losses against a moving
                    reference. With loss aversion near 2.25, the interim dip weighs more than the matching recovery, so
                    the year feels worse than its plus 10 percent close.
                </p>
                <p>
                    A broad frame scores the whole stretch from the 61 start. The dip-first year is then one leg of a
                    plus 21 percent total, and the interim dip washes out. Investors who check monthly statements live
                    in the narrow frame, and may sell a ride they would keep if they judged the total.
                </p>
                <p>
                    Grosshans and Zeisberger put it as soccer: a draw feels different after chasing it than after giving
                    up a lead. Stocks have no final whistle, which is why the second year matters. It asks whether the
                    feeling carries over. It did not.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePricePathsStudy() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-study-heading">
            <SectionHeading id="lab-price-paths-study-heading">what 101 students did</SectionHeading>
            <DocumentSectionBody>
                <p>
                    These rides come from a 2018 Innsbruck seminar study with 101 students. After each year,
                    participants scored satisfaction from minus 4 to plus 4 and estimated the price in 12 months. The
                    dip-first year scored 1.55, the climb-first year 0.40, on identical plus 10 percent closes.
                </p>
                <p>
                    In the shared second year the prior ride stopped mattering: satisfaction followed the current period
                    only. Price estimates barely moved with the pattern either, at 71.02 against 71.29 on a 67.1 close,
                    and tracked what participants remembered of the peak and trough instead.
                </p>
                <p>
                    The survey also asked the price at which holding felt neutral to sell. Distance from that
                    self-stated reference point moved satisfaction in the first year only, another reference-point
                    effect. The confidence intervals told their own story: their width meant nothing, but their skew was
                    significant with the opposite sign to Grosshans and Zeisberger, so estimates hugged the remembered
                    peak or trough. The pattern repeated in memory even where the forecast barely moved.
                </p>
                <p>
                    Read through Tversky and Kahneman 1981, the two moves are segregating and integrating. The demo lets
                    you try both: judge each year alone from its kink, or judge the whole stretch as one total.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePricePathsSurprise() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-surprise-heading">
            <SectionHeading id="lab-price-paths-surprise-heading">what surprised me</SectionHeading>
            <DocumentSectionBody>
                <p>
                    The gap I expected is not the gap I got. I thought the first year would tint the second. It did not:
                    satisfaction reset with the current chart. And the estimates barely moved at all, 71.02 against
                    71.29, both short of another plus 10 percent. The pattern changed how the year felt and left the
                    forecast alone.
                </p>
                <p>
                    The honest footnote is the sample. 101 students, no pay. I trust the shape of it more than the
                    decimals.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePricePathsSources() {
    return (
        <DocumentSection aria-labelledby="lab-price-paths-sources-heading">
            <SectionHeading id="lab-price-paths-sources-heading">sources</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Loss aversion and the value function come from Kahneman and Tversky 1979 (
                    <Anchor href="https://doi.org/10.2307/1914185">Econometrica 47(2):263-291</Anchor>) with the 1992
                    median estimate (
                    <Anchor href="https://doi.org/10.1007/BF00122574">
                        Journal of Risk and Uncertainty 5(4):297-323
                    </Anchor>
                    ). Frequent evaluation plus loss aversion is Benartzi and Thaler 1995 (
                    <Anchor href="https://doi.org/10.2307/2117876">Quarterly Journal of Economics 110(1):73-92</Anchor>
                    ).
                </p>
                <p>
                    The rides and the student results follow Grosshans and Zeisberger 2018 (Journal of Banking and
                    Finance 87:397-410) and Schwaiger et al. 2018 (
                    <Anchor href="https://EconPapers.repec.org/RePEc:inn:wpaper:2018-17">working paper 2018-17</Anchor>
                    ).
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleSources() {
    return (
        <DocumentSection aria-labelledby="lab-sources-heading">
            <SectionHeading id="lab-sources-heading">sources</SectionHeading>
            <DocumentSectionBody>
                <p>
                    For an introduction, read Daniel Kahneman's{" "}
                    <Anchor href="https://en.wikipedia.org/wiki/Thinking,_Fast_and_Slow">
                        Thinking, Fast and Slow
                    </Anchor>
                    . For the original research, see Kahneman and Tversky 1979 (
                    <Anchor href="https://doi.org/10.2307/1914185">Econometrica 47(2):263-291</Anchor>) and Tversky and
                    Kahneman 1992 (
                    <Anchor href="https://doi.org/10.1007/BF00122574">
                        Journal of Risk and Uncertainty 5(4):297-323
                    </Anchor>
                    ).
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}
