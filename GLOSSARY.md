# Glossary

A personal portfolio that presents skills, experience, and personality through a financial-market /
terminal metaphor. This glossary defines the canonical vocabulary for that domain; agents should use
these terms exactly when naming components, tests, issues, or copy.

## Market metaphor

The portfolio presents the developer's career as a traded instrument. All market vocabulary is
metaphor: nothing here connects to real markets or live data.

**Theme**: The color mode a visitor can toggle (light or dark); until they choose, it follows the
system preference, the choice persists per visitor, and the `use system theme` command hands it back
to the system. _Avoid_: skin, appearance, display mode, market theme

**Headline Figure**: The one sourced number a project carries on the `/projects` index, with its
unit (`16 routes prerendered`). At most one per project, and it is proof rather than a KPI. _Avoid_:
metric, stat, number block, KPI

## Terminal grammar

The terminal is the medium, not costume: these are structural elements with real utility, never
decoration.

**Terminal Command Header**: The monospace shell command (e.g. `whoami`, `cat story.md`) that opens
every section. Exactly one command per section, no subordinate text beneath it. _Avoid_: eyebrow,
kicker, section label

**Command Palette**: The Cmd+K overlay combining page navigation, actions, and Pagefind search
results. _Avoid_: search bar, launcher, spotlight

**Pixel Avatar**: The 6×5-pixel face in the fixed footer. Its mood follows the route: `idle`
everywhere, `wink` on `/about`, `sleepy` on `/logs`, `talk` on `/contact`, `scan` on `/`. Between
midnight and 6am local time it is `sleepy` everywhere. `sleepy` trails rising `z`s. _Avoid_: profile
picture, mascot, avatar image

**Logs**: The blog, presented as log entries under `cd ~/logs` (the home stream opens with
`tail -f ~/logs`). Entries are written for the Passer-by: self-contained, referencing site copy
without restating it. _Avoid_: blog roll, news, journal

**Log Entry**: One written piece under `/logs`, addressed to the Passer-by and reachable at
`/logs/{id}`. _Avoid_: post, blog post, article

**Lab**: One small interactive experiment about how people decide, listed on `/labs` under
`ls ~/labs` and reachable at `/labs/{id}` under `cat {id}.md`. The `/labs` index lists the entries
in `LABS` (`src/features/lab/registry.ts`), and each lab page is a route in `src/routes/labs` that
composes its prose sections, demos, and value chart from `src/features/lab`. Unlike a Log Entry, a
lab has no markdown file in `content/`; its prose and its interactive parts live in code. The
prospect theory prose lives in `src/core/lab/article-content.ts`, which the lab page renders and
`scripts/tape.ts` reads for the `/labs` and `/labs/prospect-theory` tape prints. _Avoid_:
playground, sandbox, log entry

**Hidden Note**: A row in the D1 table `ama_notes` that `/ask` and the MCP ask tool read at request
time and add to the tape as a note print. Hidden notes live outside the repo and have no page.
`src/features/ask/ama-notes.ts` loads them from the `DB` binding; when the binding is missing or the
query fails, `/ask` and `/mcp` answer from the public tape alone. _Avoid_: background file, draft

**Note Source**: A cited answer source drawn from a hidden note. Responses carry it only as
`{ kind: "note" }`, without the note title or text, and the AMA UI lists it once as the plain label
`from my notes`, with no link. _Avoid_: citation, note link

**Passer-by**: The assumed Log reader: anyone arriving at an entry directly from a search result or
shared link, with zero prior context about Kevin or the site. _Avoid_: audience, visitor, reader

**Specimen Panel**: The creative north star: interface elements treated as deliberate typographic
specimens, borrowing Bloomberg Terminal density without nostalgia. Defined in full in
`docs/design/system.md`. _Avoid_: card, dashboard

**StackRow**: The `src/pattern` framed-row primitive.

**PageColumn**: The page column: flex-1 growth, viewport padding, centered `max-w-6xl`. Index,
register, and custom pages compose on it directly; document and detail pages get it through their
page component. _Avoid_: shell, wrapper

**DocumentPage**: A prose document page: `PageColumn`, narrow measure, and a page `header` the
caller composes as a child. _Avoid_: ProseShell, shell, template

**DetailPage**: An entry page: `PageColumn` plus `Seo`. The route passes breadcrumbs through
`sectionTrail`. _Avoid_: DetailShell, shell, template

**Breadcrumb**: One labeled link in the trail from the homepage to the current entry. `sectionTrail`
builds the trail; the trail renders as JSON-LD. _Avoid_: crumb

**TerminalSection**: A command-opened section: full-width rule, reveal, exactly one
`TerminalCommandHeader`, which also names it. Joins the terminal stem. _Avoid_: SectionShell, shell,
block, landing section

**Register**: A browsable list of entries presented as uniform framed rows (the logs index, related
entries, search hits). One `RegisterRow` per entry. A `Register` with a side rail uses
`RegisterWithRail`. _Avoid_: list, grid, card deck, table

**RecordRow**: One labeled record in a case file or reference (role, stack, status). Label width is
a variant, never a call-site class. _Avoid_: key-value row, metadata row, field

**PageHeader**: The opening block of a page. A plain `header` the route writes, holding
`TerminalCommandHeader`, `PageHeaderTitle`, and on a log entry a meta `div`, as children. There is
no `PageHeader` component; `PageHeaderTitle` is the shared part. This site's terminal command is a
child, not a slot. _Avoid_: page hero, title block

**DocumentSection**: A labelled section: the caller composes `SectionHeading` and the body as
children of `DocumentSection`. Change `DocumentSectionBody`'s element with `render` (`div` by
default, or a `p` for a single paragraph). _Avoid_: section wrapper, content block

**CodeBlock**: A code snippet: the caller composes `CodeBlockTitle` and `CodeBlockContent` as
children of `CodeBlock`. `CodeBlockContent` carries the text and takes `lineNumbers` and
`defaultWrap`; copy takes the whole block, not one line. _Avoid_: code box, snippet box

## External names

Words owned by a protocol, framework, or the platform keep their spelling even when they collide
with a term above: the MCP `server-card`, OpenGraph `article` and `twitter:card`, HTTP `POST` and
the OpenAPI `post` operation, schema.org `BlogPosting` and `item`, the Pagefind
`data-pagefind-filter` facet, and platform options such as the `Allow` header or the `signal` handed
to `registerTool`. Code that touches them keeps precise locals (`logEntry`, `trail`, `tapePrints`)
so the external word never leaks into a name.
