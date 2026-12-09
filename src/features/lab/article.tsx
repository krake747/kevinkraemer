import { LabDemoBet, LabDemoReference } from "@features/lab/demo"
import { renderMath } from "@features/lab/format"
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
                    results in their papers.
                </p>
                <p>I enjoyed them a lot.</p>
                <p>I like behavioural finance because it teaches people about their own decisions.</p>
                <p>This small lab is my version of those rooms, so you can try it yourself.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhat() {
    return (
        <DocumentSection aria-labelledby="lab-what-heading">
            <SectionHeading id="lab-what-heading">what prospect theory says</SectionHeading>
            <DocumentSectionBody>
                <p>Why do people play it safe with gains, and take risks with losses?</p>
                <p>
                    Prospect theory is the answer Daniel Kahneman and Amos Tversky gave in 1979. It explains choices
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
                    2.25. The two questions below put you in that spot.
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
                    The list at the top named three ideas, and loss aversion took the first. The other two live here:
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
                <p>The same holds for words.</p>
                <p>Wording changes choices when the numbers stay the same.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhyItMatters() {
    return (
        <DocumentSection aria-labelledby="lab-why-it-matters-heading">
            <SectionHeading id="lab-why-it-matters-heading">why it matters</SectionHeading>
            <DocumentSectionBody>
                <p>
                    In the slider above, the €1,000 bonus feels like a gain if you expected €500, and a loss if you
                    expected €2,000. The comparison changes how you judge it.
                </p>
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
