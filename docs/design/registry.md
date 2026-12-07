# Registry: shadcn distribution

Source of truth: `registry.json`, `registry/kk-theme.css`, `src/app.css`, `src/ui/**`.

`registry.json` at the root turns this repo into a shadcn GitHub registry. Another project installs
atoms with `pnpm dlx shadcn@latest add krake747/kevinkraemer/button`. Pin published commands to a
tag, such as `krake747/kevinkraemer/button#v1.0.0`.

## What ships

`src/ui` atoms plus two lib items (`kk-cva-config`, `kk-render`), the `kk-theme` item from
`registry/kk-theme.css`, and the `kk-fonts` item from `public/fonts`. Component files install in
place under `~/src/ui`, so `@ui` imports keep working when the consumer maps `@ui/*` to `./src/ui/*`
in `tsconfig.json`.

## Single source rule

`registry/kk-theme.css` owns every shared style: fonts, `kk` tokens, the `data-color-scheme` dark
variant, focus visible, and the `kk` utilities. `src/app.css` imports it and owns only app chrome:
document base, header and footer heights, page top spacing, hero and reveal machinery, the theme
toggle transition, and print rules. Change a shared value in `registry/kk-theme.css`, change an app
value in `src/app.css`. Nothing is mirrored. Component items point at `src/ui` directly, so they
need no mirroring.

## Consumer setup

Solid 2 plus Tailwind CSS v4. Map `@ui/*` to `./src/ui/*`, import the theme file after
`@import "tailwindcss"`, and install `kk-fonts` so the `@font-face` paths under `/fonts` resolve.
Validate from the CLI with `pnpm dlx shadcn@latest registry validate krake747/kevinkraemer`.
