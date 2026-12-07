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
                The parts install through the shadcn CLI into a Solid 2 plus Tailwind CSS v4 project. One command copies
                the source into <InlineCode>src/ui</InlineCode>, installs the npm packages it names, and pulls shared
                pieces like the CVA config by itself. Map <InlineCode>@ui/*</InlineCode> to{" "}
                <InlineCode>./src/ui/*</InlineCode> in <InlineCode>tsconfig.json</InlineCode> so the imports resolve.
            </DocumentSectionBody>
            <CodeBlock class="mt-4">
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{INSTALL_ATOM}</CodeBlockContent>
            </CodeBlock>
            <DocumentSectionBody render={(renderProps) => <p {...renderProps} />} class="mt-4">
                Color, type, and the shared utilities come as the theme item with its fonts. Import the theme file after{" "}
                <InlineCode>tailwindcss</InlineCode>.
            </DocumentSectionBody>
            <CodeBlock class="mt-4">
                <CodeBlockTitle>terminal</CodeBlockTitle>
                <CodeBlockContent>{INSTALL_THEME}</CodeBlockContent>
            </CodeBlock>
        </DocumentSection>
    )
}
