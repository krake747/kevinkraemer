# Design System: Kevin Kraemer · Portfolio

Source of truth: `registry/kk-theme.css`, `src/app.css`, `src/features/log/prose.css`, `src/ui/**`,
`src/pattern/**`, `src/app.tsx`, `src/document.tsx`.

The site is a **Specimen Panel**: interface elements treated as deliberate typographic specimens,
borrowing Bloomberg Terminal density without nostalgia. Warm charcoal grounds, dark primary, light
keeps full fidelity. The terminal is the medium (command headers, palette, status bar), never a CRT
costume. Emerald is the only signal.

A change is done when the `Specimen Panel` still reads as one system, and the page file still
matches the route's job.

Unless a page file marks a bullet **Proposal**, it describes the site as shipped.

## Where to look

| File                             | Answers                                                                               |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| [`tokens.md`](./tokens.md)       | Color, type, surfaces, controls, forms: the condensed per-token rules                 |
| [`structure.md`](./structure.md) | How a page and a section open: command headers, grammar, prose sections               |
| [`motion.md`](./motion.md)       | Easing, reveal cadence, what may animate, reduced motion                              |
| [`projects.md`](./projects.md)   | The /projects register and case page: the one ruled exception, kept as worked example |
| [`registry.md`](./registry.md)   | The shadcn registry: what ships, the theme sync rule, consumer setup                  |

Other routes carry no page file; they read tokens plus structure directly.

## Layer rule: what you may type into `class`

Why: a shade that is not in this list is invisible in review and drifts the palette one screen at a
time. Two classes for the same job is how the site stops reading as one system.

Allowed, in this order of preference:

1. **A `src/ui` or `src/pattern` component with a variant prop.** First choice, always. `Anchor`,
   `Button`, `Badge`, `Toggle`, `Input`, `Slider`, `InlineCode`, `Kbd`, `DecorMark` live in
   `src/ui`; `Stack`, `StackRow`, `TerminalCommandHeader`, `SectionHeading`, `PanelLabel`,
   `CodeBlock`, `CodeBlockTitle`, `CodeBlockContent` live in `src/pattern` (`stack.tsx`,
   `terminal.tsx`, `section.tsx`, `panel.tsx`, `code-block.tsx`). The variant union is the source of
   truth for what exists.
2. **Tailwind scale classes**: `stone-*` for light grounds, text, and all borders and text in both
   schemes; `emerald-*` for signal; `amber-*` for warning. Exact values and mix percentages:
   `registry/kk-theme.css` and the `src/ui` variants. Dark surfaces are the exception: they read the
   `kk-*` tokens (`bg-kk-ground`, `bg-kk-panel`, `bg-kk-tint`, `bg-kk-stage`, `border-kk-line`),
   defined in `@theme` with measured values, because no Tailwind default matches the target.
3. **`@theme` tokens**: `--ease-out-quart` and the other easing curves. The graph colors
   (`--graph-accent`, `--graph-frame`, `--graph-muted`, `--graph-faint`) are plain `:root`
   declarations in `prose.css`, beside their dark overrides: nothing uses them as theme keys, so
   `@theme` would tree-shake them away.

Never:

- A raw hex, `rgb()`, or `oklch()` in a component. The only hex in `src` is the `theme-color` pair
  in `src/pattern/seo.tsx`, which writes browser chrome and cannot read a class.
- A new shade of stone, emerald, or amber. Match the nearest existing usage instead.
- A background, text, or border color invented at a call site. If no component variant gives you the
  look, the variant is missing: add it to the component's inline CVA, do not override `class`.
  Custom values live in exactly one place: `@theme` `--color-kk-*` tokens in
  `registry/kk-theme.css`, prefixed `kk` so no reviewer mistakes them for Tailwind defaults.

## Module shape

- A module is a component file holding the root plus its parts under one prefix (`DocumentSection`,
  `DocumentSectionBody`), with CVA entries inline via the shared `cva.config.ts`. A fixed class
  string stays inline; `cva({ base })` with no variants is an extra indirection for one string.
- Keep a part in the root's file while it only makes sense with the root; promote it to its own
  module once it is used alone (`SectionHeading`, `StackRow`).
- Every leaf imports the same variants module, so HTML written by a component and HTML written
  inline share one class vocabulary:
  `class={cx("hit-area-x-1", anchor({ variant: "muted", size: "xs", underline: false }))}`.
- Imports run `features → pattern, ui` only. A variants module that a single feature consumes
  belongs to that feature, not to `src/ui`.
- Variants are CVA, not caller overrides: a padding, tone, size, or alignment difference is a
  variant prop, never `class="py-12"` at the call site.
- A caller that narrows or forwards a variant derives the type from the recipe, never a re-typed
  string union. Export a named alias when the type crosses a module boundary (`AnchorVariant`,
  `StackRowSize`).
- A component that owns a cva variant function takes the caller class into that function, still
  wrapped in `cx` so Tailwind conflicts merge:
  `class={cx(anchor({ variant: props.variant, class: props.class }))}`.
- Primitive props come from the platform: `ComponentProps<"tag">` for element props,
  `VariantProps<typeof variant>` for CVA values. A part that takes `render` uses `WithRender` from
  `@ui/render`, never a bespoke render signature. A part that reuses another component's CVA values
  narrows them (`Extract`/`Pick`), never restates the literals. When a part's element changes with
  `render`, the rendered tag's attributes flow through the supplied props (`Badge` as an `a` takes
  `href` that way).
- Change the element with ui-sdk `render`, never an `as` prop. The default remains the component's
  natural tag (`div` for `Stack` and `StackRow`, `span` for `Badge`, `div` for
  `DocumentSectionBody`). A function passed to `render` must forward the supplied props, as in
  `node_modules/@ui-sdk/solid/docs/parts-and-composition.md`.

## Shared chrome

Fixed header and footer share `--header-h` (`2.5rem`, the `h-10` token) plus the safe-area inset on
the outer edge. The header uses `kk-header-h`, the footer uses `kk-footer-h`, with the
`border-kk-line` hairline drawn inside that height, plus `backdrop-blur-sm` on `bg-kk-ground/95`
(`header.tsx`, `footer.tsx`). These two `border-b`/`border-t` are the sanctioned exceptions to the
no-hairline rule in `tokens.md`.

- Header: `KK` home mark, page routes, in-page section links on `/` and `/career`, command palette,
  theme toggle. The palette is also mobile navigation (there is no hamburger).
- Header routes are exactly three: `/`, `/career`, `/logs` (`topNav: true` in
  `src/core/site/navigation.ts`). Every other route is palette-only. A new route does not earn a
  header slot by existing.
- Footer: pixel avatar, “Built with intent”, `~/ds`, `~/developers`, year. Status-line look. It may
  overlay in-flow content, including the first viewport; that is not a bug to fix by un-fixing the
  bar or padding the hero clear of it.
- Skip link is first in the document's tab order (`document.tsx`). Theme follows
  `prefers-color-scheme` until the visitor chooses; the choice persists through `createColorScheme`
  with `createLocalStorage("kk-color-scheme")` in `src/core/theme.ts`, wired via `<Preferences>` in
  `src/app.tsx`. The palette command `use system theme` clears the choice. `ThemeSync`
  (`src/features/theme/sync.tsx`) keeps the `theme-color` meta and favicons on the resolved scheme.
