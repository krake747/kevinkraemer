import { siteContent } from "@core/content/site-content"
import { site } from "@core/site/site-meta"
import { canonicalFor } from "@core/site/urls"
import { LogFilter } from "@features/log/filter"
import { LogHeader } from "@features/log/header"
import { LogNoScript } from "@features/log/no-script"
import { PageColumn } from "@pattern/page"
import { BreadcrumbSchema, Seo } from "@pattern/seo"

export default function LogsRoute() {
    return (
        <PageColumn>
            <Seo title="Logs" description={site.feed.description} path="/logs" />
            <BreadcrumbSchema items={[{ name: "Home", url: canonicalFor("/") }, { name: "Logs" }]} />
            <LogHeader />
            <LogFilter entries={siteContent.logs} />
            <LogNoScript entries={siteContent.logs} />
        </PageColumn>
    )
}
