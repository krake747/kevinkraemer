import { PageColumn, PageHeaderTitle } from "@pattern/page"
import { ReturnToRegister } from "@pattern/register"
import { Seo } from "@pattern/seo"
import { TerminalCommandHeader } from "@pattern/terminal"
import { Meta } from "@solidjs/meta"
import { httpStatus } from "@solidjs/web"

export function LogNotFound() {
    httpStatus(404)

    return (
        <PageColumn>
            <Seo title="Log not found" description="The requested log entry does not exist." />
            <Meta name="robots" content="noindex, nofollow" />
            <header>
                <TerminalCommandHeader command="cat missing.txt" class="mb-4" />
                <PageHeaderTitle>Log not found</PageHeaderTitle>
            </header>
            <ReturnToRegister href="/logs" class="mt-6">
                Back to all logs
            </ReturnToRegister>
        </PageColumn>
    )
}
