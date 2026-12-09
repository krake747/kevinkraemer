import { renderMath } from "@features/lab/format"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { Anchor } from "@ui/anchor"

export function LabArticleWhy() {
    return (
        <DocumentSection aria-labelledby="lab-why-heading">
            <SectionHeading id="lab-why-heading">why I built this</SectionHeading>
            <DocumentSectionBody>
                <p>I like behavioural finance because of what it teaches people about their own decisions.</p>
                <p>I built this small lab to share a bit of that in a way you can try for yourself.</p>
                <p>
                    The idea comes from university, where I joined the experimental finance labs and enjoyed them a lot.
                </p>
                <p>I decided to bring a small version of that to my personal website.</p>
                <p>
                    You entered the lab without knowing what the experiment would be. The professors and PhD students
                    later used the results as empirical research for their papers.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleWhat() {
    return (
        <DocumentSection aria-labelledby="lab-what-heading">
            <SectionHeading id="lab-what-heading">what prospect theory says</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Prospect theory describes how people decide under risk. Daniel Kahneman and Amos Tversky proposed it
                    in 1979 to explain choices that expected utility could not explain.
                </p>
                <ul class="list-disc pl-5">
                    <li>People treat gains and losses asymmetrically.</li>
                    <li>The same facts lead to different choices when they are framed differently.</li>
                    <li>People judge gains and losses against a reference point.</li>
                </ul>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleEvaluation() {
    return (
        <DocumentSection aria-labelledby="lab-evaluation-heading">
            <SectionHeading id="lab-evaluation-heading">the evaluation</SectionHeading>
            <DocumentSectionBody>
                <p>A prospect with outcomes x1 to xn, each with probability p1 to pn, values as the weighted sum.</p>
                <div
                    class="text-stone-900 dark:text-stone-100"
                    innerHTML={renderMath("V = \\sum_{i=1}^n \\pi(p_i) v(x_i)", true)}
                />
                <p class="font-mono text-xs text-stone-600 dark:text-stone-400">V = sum π(p_i) v(x_i), i = 1..n</p>
                <ul class="list-disc pl-5">
                    <li>V: overall value of the prospect to the decision maker.</li>
                    <li>
                        x<sub>i</sub>: outcome i, measured as a gain or loss against the reference point, not final
                        wealth.
                    </li>
                    <li>
                        p<sub>i</sub>: objective probability that outcome x<sub>i</sub> occurs.
                    </li>
                    <li>
                        v(x<sub>i</sub>): subjective value of gain or loss x<sub>i</sub>. The curve below plots this
                        function.
                    </li>
                    <li>
                        π(p<sub>i</sub>): decision weight for probability p<sub>i</sub>. Small probabilities weigh more
                        than they should, moderate to high ones weigh less.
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
                <p>Losses weigh more than equal gains. The 1992 estimate puts the ratio near 2.25.</p>
                <p>
                    Loss aversion was the part that opened my eyes. It also helped me understand how to deal with losses
                    in general.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleFraming() {
    return (
        <DocumentSection aria-labelledby="lab-framing-heading">
            <SectionHeading id="lab-framing-heading">framing effect</SectionHeading>
            <DocumentSectionBody>
                <p>Wording changes choices when the numbers stay the same.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleReference() {
    return (
        <DocumentSection aria-labelledby="lab-reference-heading">
            <SectionHeading id="lab-reference-heading">reference point</SectionHeading>
            <DocumentSectionBody>
                <p>A reference point is the benchmark people use to judge an outcome as a gain or a loss.</p>
                <p>
                    A yearly bonus of €1,000 reads as a gain when it is the usual amount, and as a loss when €2,000 was
                    expected.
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
                    Start with Kahneman and Tversky 1979 (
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
