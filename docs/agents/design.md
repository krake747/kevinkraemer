# Design

Visual language lives in `docs/design/`. Tokens and components stay the source of truth in
`registry/kk-theme.css`, `src/app.css`, `src/features/log/prose.css`, `src/ui/**`, and the base
layouts.

The system file answers which component and variant to use. The page file answers what the route is
for. Read only the first and you ship a correct component with the wrong job. Read only the second
and you hand-roll the right job.

System files:

| File           | Answers                                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| `system.md`    | The character, the layer rule (what you may type into `class`), module shape, and shared chrome. Read it first. |
| `tokens.md`    | Color, type, surfaces, controls, and forms as condensed per-token rules.                                        |
| `structure.md` | How a page and a section open, including command headers, grammar, and prose sections.                          |
| `motion.md`    | Easing, reveal cadence, and reduced motion.                                                                     |
| `projects.md`  | The `/projects` register and case page, kept as the worked example of a ruled exception.                        |
| `registry.md`  | The shadcn registry: what ships, the theme sync rule, consumer setup.                                           |

When building UI, read `system.md` plus the one file the task touches. Positioning and audience:
`docs/agents/product.md`.

## Part page copy

A `/ds` page talks like the person who built the part, not a manual. Open with the job and a real
example from the site, say why a rule exists, and vary the shape between pages. First person is
allowed once in a while. The test is whether a sentence could sit unchanged on another part's page;
if it could, it is too generic.

A new route carries no page file; it reads tokens plus structure directly. No module-level constants
for class strings or static cx(...) calls; put classes inline on the element or in a CVA variant in
`src/ui`.

A change is done when the `Specimen Panel` still reads as one system.
