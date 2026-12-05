import { siteContent } from "@core/content/site-content"
import { colorScheme } from "@core/theme"
import { CommandPalette } from "@features/command-palette/command-palette"
import { Footer } from "@features/footer/footer"
import { Header } from "@features/header/header"
import { ThemeSync } from "@features/theme/sync"
import { ThemeToggle } from "@features/theme/toggle"
import { registerWebMcpTools } from "@features/webmcp/register"
import { createPageTransition } from "@pattern/create-page-transition"
import { createRouter, intentPreload, useIsRouting, useNavigate } from "@solidjs/router"
import { fileRoutes } from "@solidjs/router/fs"
import { isServer } from "@solidjs/web"
import { bindViewport, prepareAnnouncements } from "@ui-sdk/core"
import { Preferences } from "@ui-sdk/solid/preferences"
import { onCleanup, onHydrationEnd, type ParentProps } from "solid-js"
import { pageRoutes } from "virtual:file-routes"

import "./app.css"

const Router = createRouter({ routes: fileRoutes(pageRoutes), preloadLinks: intentPreload() })

function Layout(props: ParentProps) {
    const navigate = useNavigate()
    const isRouting = useIsRouting()
    const webMcp = new AbortController()

    onCleanup(() => webMcp.abort())

    if (!isServer) {
        const cleanupViewport = bindViewport(document.documentElement)

        onCleanup(cleanupViewport)

        createPageTransition(navigate, isRouting)
    }

    onHydrationEnd(() => {
        if (isServer) {
            return
        }
        registerWebMcpTools(siteContent.logs, navigate, webMcp.signal)
        prepareAnnouncements(document)
    })

    return (
        <>
            <ThemeSync />
            <Header>
                <CommandPalette />
                <ThemeToggle />
            </Header>
            <main id="main" data-pagefind-body class="flex flex-1 flex-col pb-10">
                {props.children}
            </main>
            <Footer />
        </>
    )
}

export default function App() {
    onHydrationEnd(() => {
        if (isServer) {
            return
        }
        document.documentElement.dataset.hydrated = ""
    })

    return (
        <Preferences preferences={[colorScheme]}>
            <Router>{(props) => <Layout>{props.children}</Layout>}</Router>
        </Preferences>
    )
}
