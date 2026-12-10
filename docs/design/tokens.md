# Tokens: color, type, surfaces, controls, forms

Source of truth: `registry/kk-theme.css`, `src/ui/**`, `src/features/log/prose.css`. This file
condenses the former per-token pages; `system.md` stays the index.

## Color: `Single Signal`

Two hues on warm charcoal: **stone** carries text and light grounds, **emerald** is the one signal
capped at `≤10%` of any screen, **amber** is reserved for warnings. Dark surfaces are **`kk`
tokens**: `kk-ground` page, `kk-panel` panel and input, `kk-tint` code and tinted fill, `kk-stage`
specimen canvas, `kk-line` hairlines. Values are measured from the Grok marketing page in a live
browser session, never Tailwind defaults. No other color.

| Ground          | Class               | Light                       | Dark                        |
| --------------- | ------------------- | --------------------------- | --------------------------- |
| Page            | `bg-kk-ground`      | `oklch(97.96% …)` `#f9f8f7` | `oklch(18.3% …)` `#131211`  |
| Panel, input    | `bg-kk-panel`       | `oklch(99.65% …)` `#fefefc` | `oklch(20.54% …)` `#181716` |
| Inline code     | `bg-kk-tint`        | `oklch(95.81% …)` `#f1f1f1` | `oklch(23.96% …)` `#201f1d` |
| Specimen        | `bg-kk-stage`       | `oklch(93.3% …)` `#e9e9e7`  | `oklch(26.5% …)` `#262523`  |
| Code block      | `bg-kk-panel`       | Grok panel                  | `dark:bg-kk-panel`          |
| Selected toggle | `bg-emerald-500/10` | unchanged                   | `dark:bg-emerald-500/20`    |

Text stays on the stone scale; never emerald body text. Hairlines are `border-kk-line`, active
`border-emerald-500/30`. Theme follows system until chosen, persisted in `src/core/theme.ts`.

## Type: `Mono Chrome, Geist Body`

**Geist** (`--font-sans`) is the base face on `html` and carries body copy: `DocumentSectionBody`,
`RegisterRow` descriptions, `.typeset-log` paragraphs, and feature prose (home hero and contact
copy, CV text, `/uses` and contact notes), with `ss01`/`ss02`. **OpenMono** carries the chrome and
is applied with `font-mono`, which resolves to it, in `400` and `600`. Log and section headings stay
mono. Hierarchy elsewhere comes from size and weight, never a second family. Sizes: `text-xs`
chrome, `text-sm` secondary, `text-base` body and inputs, floor `text-[11px]` dense data only. One
prose measure: `max-w-prose` at `text-*/[1.8]`; UI copy at component width. Size and leading combine
in one class, never a separate `leading-*`. `tracking-tight` on headings. Headings and `output`
result lines `text-balance`, body `text-pretty`. `tabular-nums` on dates, counts, figures.

## Surfaces: `Panel, Not Hairline`

A surface is open text or one framed `1px` panel. No shadows. `rounded-none` everywhere except
`InlineCode` and the `MatchHighlight` `mark` (`rounded-xs`). `Stack` is `flex-col gap-2` with no
dividers; `StackRow` is the framed panel in `default` / `compact` / `relaxed` / `roomy` /
`spacious`. Entry rows link once with group hover; record rows never hover. No padding overrides, no
`divide-y`. One `border-t` rule allowed between landing sections; the `/projects` ruled register is
the documented exception. Board cells are columns of one panel, not list rows.

## Controls: which component

URL change goes to `Anchor`; filter toggle to `Toggle`; action to `Button`; label to `Badge`; a
number set by feel to `Slider`. One of a few options goes to a ui-sdk radio group (feature-owned
until second use). `Anchor` variants: `prose` default, `mono`, `muted`; `size` is `xs`, `sm`,
`base`, `2xl`; underline is on by default. No call-site restyle. `Button` variants `primary` /
`secondary` / `ghost`; never navigates, never disabled: omit instead. `Toggle` is `aria-pressed`
filter state only. `Badge` variants `neutral` / `emerald`, one fixed size, static by default; link
styling applies only when the badge renders as an `a` through `render`. Off-site links take
`external` on `Anchor`: new tab plus the `sr-only` note, no call-site attrs. When a `Badge` is a
link, the caller puts `href`, `target` and `rel` on that `a` in `render`, and puts the `sr-only`
note in its children for an off-site tab. Same-site documents (feeds, text files, the PDF) keep
`rel="external"`: the value is the router's opt-out from client-side navigation, not a new tab.

## Forms: `Input`, focus, hit areas

`Input` is a square `<label>` frame owning border, ground, and focus; the inner input is bare with
`outline-none`. `text-base` with `pointer-fine:text-sm` stops iOS zoom without punishing wide touch
screens; never gate it on a width breakpoint. Focus is `focus-within:border-emerald-500` plus
`ring-emerald-500/20`; the global default is `:focus-visible outline-emerald-500`. Under
`forced-colors: active` that outline is `2px solid CanvasText`. Never ship `outline-none` alone.
`Slider` is the one continuous control: a hairline rail, a square thumb, and a readout beside the
label. Name every thumb. Small targets grow via `hit-area-*`; the `ghost` `Button` and `Toggle`
already carry theirs. Scroll containers use `kk-scrollbar` plus `scroll-fade-y`. No checkbox,
switch, select, or textarea ships; a needed toggle is a feature-owned `StackRow compact`
`role="switch"` row promoted to `src/ui` only on second use. A single choice between a few options
uses the ui-sdk radio group (`RadioGroup` and `Radio` from `@ui-sdk/solid/radio`), feature-owned
like the switch row and promoted to `src/ui` and `/ds` only on second use. Its selected look builds
on the `secondary` `Button` look, with `data-checked:` for the selected state, and keyboard use
follows the radio pattern.
