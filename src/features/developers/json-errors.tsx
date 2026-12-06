import { origin } from "@core/site/urls"
import { DevelopersProse } from "@features/developers/prose"
import { CodeBlock, CodeBlockContent } from "@pattern/code-block"
import { DocumentSection, SectionHeading } from "@pattern/section"
import { InlineCode } from "@ui/inline-code"

const JSON_ERROR_EXAMPLE = `curl -H "Accept: application/json" \
  ${origin}/path-that-does-not-exist`

const JSON_ERROR_BODY = `{
  "type": "https://httpstatuses.com/404",
  "title": "Not Found",
  "status": 404,
  "detail": "No page exists at /path-that-does-not-exist.",
  "code": "NOT_FOUND",
  "hint": "Check the URL against /sitemap-index.xml or read /llms.txt."
}`

export function DevelopersJsonErrors() {
    return (
        <DocumentSection aria-labelledby="json-errors-heading">
            <SectionHeading id="json-errors-heading">json errors</SectionHeading>
            <div class="grid gap-6">
                <CodeBlock>
                    <CodeBlockContent>{JSON_ERROR_EXAMPLE}</CodeBlockContent>
                </CodeBlock>
                <DevelopersProse>
                    Errors follow RFC 9457 problem details with the site extensions <InlineCode>code</InlineCode> and{" "}
                    <InlineCode>hint</InlineCode>:
                </DevelopersProse>
                <CodeBlock>
                    <CodeBlockContent>{JSON_ERROR_BODY}</CodeBlockContent>
                </CodeBlock>
            </div>
        </DocumentSection>
    )
}
