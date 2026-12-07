import { CodeBlock, CodeBlockContent, CodeBlockTitle } from "@pattern/code-block"
import { DocumentSection, DocumentSectionBody, SectionHeading } from "@pattern/section"
import { InlineCode } from "@ui/inline-code"

const INSTALL_ATOM = "pnpm dlx shadcn@latest add krake747/kevinkraemer/button"
const INSTALL_THEME = "pnpm dlx shadcn@latest add krake747/kevinkraemer/kk-theme krake747/kevinkraemer/kk-fonts"

export function DsInstallSection() {
    return (
        <DocumentSection>
            <SectionHeading>Installation</SectionHeading>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />}>
                Take these parts with you. One command drops a component into a Solid 2 plus Tailwind CSS v4 project and
                fetches the npm packages it names. The shared CVA config comes along on its own. I keep every import
                behind the <InlineCode>@ui/*</InlineCode> alias, so map it to <InlineCode>./src/ui/*</InlineCode> in{" "}
                <InlineCode>tsconfig.json</InlineCode>.
            </DocumentSectionBody>
            <CodeBlock class="mt-4">
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{INSTALL_ATOM}</CodeBlockContent>
            </CodeBlock>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />} class="mt-4">
                The look is a second install. Color, type, and the shared utilities come as the theme item with its
                fonts. Import that file after <InlineCode>tailwindcss</InlineCode> and the page starts looking like this
                one.
            </DocumentSectionBody>
            <CodeBlock class="mt-4">
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{INSTALL_THEME}</CodeBlockContent>
            </CodeBlock>
        </DocumentSection>
    )
}
