import { defineConfig } from "void/config"

export default defineConfig({
    inference: {
        appType: "void",
        build: "pnpm build:worker",
    },
    worker: {
        compatibility_date: "2026-03-24",
        compatibility_flags: ["nodejs_compat"],
    },
    cloudflare: {
        name: process.env.VOID_WORKER_NAME ?? "kevinkraemer",
    },
    routing: {
        notFound: "404-page",
    },
})
