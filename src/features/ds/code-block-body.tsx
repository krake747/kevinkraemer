import { CodeBlock } from "@pattern/code-block"

export function DsCodeBlockBody() {
    return (
        <CodeBlock title="terminal" lineNumbers>
            {"pnpm fmt\npnpm lint\npnpm verify"}
        </CodeBlock>
    )
}
