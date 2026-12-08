import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { Anchor } from "@ui/anchor"

export function LabArticleWhat() {
    return (
        <DocumentSection aria-labelledby="lab-what-heading">
            <SectionHeading id="lab-what-heading">what prospect theory says</SectionHeading>
            <DocumentSectionBody>
                <p>
                    Prospect theory describes how people decide under risk. It was proposed by Daniel Kahneman and Amos
                    Tversky in 1979 to explain choices that expected utility could not explain.
                </p>
                <p>Three ideas carry most of the weight.</p>
                <ul class="list-disc pl-5">
                    <li>People treat gains and losses asymmetrically.</li>
                    <li>The same facts decide differently when framed differently.</li>
                    <li>Gains and losses are read from a reference point, not from total wealth.</li>
                </ul>
                <p>Humans decide with emotion and context. Engineers who see that make calmer calls.</p>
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
                <p>Take two offers with the same expected value.</p>
                <ul class="list-disc pl-5">
                    <li>Offer A: a 50 percent chance to gain 1,000,000 yen.</li>
                    <li>Offer B: a guaranteed gain of 500,000 yen.</li>
                </ul>
                <p>Most people take the sure 500,000 yen. The risk of gaining nothing feels larger than the math.</p>
                <p>Flip it to losses and the pattern reverses.</p>
                <ul class="list-disc pl-5">
                    <li>Offer A: a 50 percent chance to lose 1,000,000 yen.</li>
                    <li>Offer B: a guaranteed loss of 500,000 yen.</li>
                </ul>
                <p>Many now take the gamble. A sure loss hurts, so people risk more to avoid it.</p>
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
                <ul class="list-disc pl-5">
                    <li>Positive: this food has a 95 percent chance of being pathogen free.</li>
                    <li>Negative: this food has a 5 percent chance of containing pathogens.</li>
                </ul>
                <p>The second sentence warns. The first reassures. The facts match.</p>
                <p>
                    Product copy works the same way. Saying a feature helps 90 percent of users reads differently from
                    saying it may confuse 10 percent, even when both describe the same rollout.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleReference() {
    return (
        <DocumentSection aria-labelledby="lab-reference-heading">
            <SectionHeading id="lab-reference-heading">reference point</SectionHeading>
            <DocumentSectionBody>
                <p>A reference point is the benchmark people use to code an outcome as gain or loss.</p>
                <p>Imagine a yearly bonus of 100,000 yen.</p>
                <ul class="list-disc pl-5">
                    <li>Case A: you receive 100,000 yen as usual. It reads as a gain.</li>
                    <li>Case B: you heard it might be 200,000 yen, then receive 100,000 yen. It reads as a loss.</li>
                </ul>
                <p>The yen match. The expectation moves the zero line, and the feeling follows it.</p>
                <p>Stakeholders do the same. Ask what baseline they compare against before you report a number.</p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticlePractice() {
    return (
        <DocumentSection aria-labelledby="lab-practice-heading">
            <SectionHeading id="lab-practice-heading">using it in engineering</SectionHeading>
            <DocumentSectionBody>
                <p>In product work, frame billing around what is saved and keep familiar UI stable.</p>
                <p>
                    A price line that reads save 800 yen invites action. The same line as pay 3,200 yen invites
                    hesitation. A large UI change resets the reference point, so explain it early and keep a transition
                    period.
                </p>
                <p>In system work, frame estimates around completion odds and frame debt around future gain.</p>
                <p>
                    There is an 80 percent chance this finishes within 20 days calms more than it takes at most 20 days.
                    Fixing debt now to gain 10 days each quarter wins more support than warning about future risk.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}

export function LabArticleLeadership() {
    return (
        <DocumentSection aria-labelledby="lab-leadership-heading">
            <SectionHeading id="lab-leadership-heading">leadership</SectionHeading>
            <DocumentSectionBody>
                <p>Goals should feel achievable and name the benefit, not only the cost.</p>
                <p>
                    Emphasize mastery and delivery while keeping extra load small. In reviews, note what works before
                    what must change, then point at growth. People hear losses loudly, so deliver critique with care.
                </p>
                <p>Summary: name the reference point, frame the gain, and price the loss honestly.</p>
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
                    ). For the full playground with weighting and the ten question game, visit biaslab.
                </p>
            </DocumentSectionBody>
        </DocumentSection>
    )
}
