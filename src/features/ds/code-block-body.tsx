import { CodeBlock, CodeBlockContent, CodeBlockTitle } from "@pattern/code-block"

export function DsCodeBlockBody() {
    return (
        <CodeBlock>
            <CodeBlockTitle>terminal</CodeBlockTitle>
            <CodeBlockContent lineNumbers>{"pnpm fmt\npnpm lint\npnpm verify"}</CodeBlockContent>
        </CodeBlock>
    )
}
