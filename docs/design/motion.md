# Motion

Source of truth: easing curves and `scroll-fade-y` in `registry/kk-theme.css`; entrance keyframes,
`@utility kk-cascade`, `@utility filter-enter`, `@utility accordion`, `read-progress`, and
`.reveal-item` in `src/app.css`; `src/pattern/create-scroll-reveal.ts`, `src/core/theme.ts`.

Motion is the terminal's cursor, not an entrance effect. The page arrives once, then reacts to
pointing and pressing. If a new animation makes the reader wait or look at it, delete it.

## What may animate

`transform` and `opacity`. Nothing else.

```
layout, width, height, top/left, filter, box-shadow, background-color
```

Why: those force layout or paint every frame, and the page is mostly text, the one thing a reflow
hurts most. Color is different: a row's ground and border may transition with `transition-colors`
(`duration-150` on a control, the default duration on a framed row), because color does not reflow.

- Accordion open/close is the one layout exception. `.accordion` transitions the `Collapsible`
  panel's `block-size`, because a collapsible has to change how much page it occupies and no
  transform produces that. It stays scoped to that one utility.
- The theme reveal animates `clip-path` on a view-transition snapshot, not on the live page, so it
  repaints nothing and reflows nothing. It is the second exception, scoped to `[data-theme-reveal]`.
- Never `transition-all`. It silently animates layout properties the day someone adds one.
- Hover that **moves or appears** is gated with `hover:pointer-fine:*`: an arrow that slides. A
  color hover on a link is not gated: the tap navigates away, so nothing sticks. Write the variant
  first: `hover:pointer-fine:translate-x-1`, not `pointer-fine:hover:…`.
- The header home mark is static. It is a navigation link used often, so its hover offers no motion:
  the hit area is the affordance. A wordmark that rotates is decoration on the one element the
  visitor needs to recognise instantly.
- Press feedback is `active:scale-97`, on small controls only (`Button`, `Toggle`). A whole row or
  panel never scales; its feedback is the ground change.

## High-frequency surfaces

The command palette is opened from the keyboard, so its row indicator and arrow-key highlight are
instant. A `duration-150` fade trails arrow-key highlight and reads as lag, and a control used at
that frequency has no motion to remove. In the palette, only the overlay moves: content fades from
`opacity: 0` and `scale(0.98)` in `duration-150` and leaves in `duration-100`; the backdrop fades in
`duration-150` and out in `duration-100`, all `ease-out-quart`, through ui-sdk's
`data-starting-style` / `data-ending-style`. Never `scale(0)`. Focus lands in the input as it
mounts, so the entrance never delays the first keystroke.

Both parts also carry `data-closed:opacity-0`. ui-sdk clears `data-ending-style` a few frames before
it unmounts the dialog, so without the closed-state rule the scrim snaps back to `opacity: 1` and
flashes dark between the end of the fade and the unmount.

## Duration and easing

House curve is `ease-out-quart`: fast out, dead stop. No bounce, spring, or overshoot. Exit is
faster than entry. Easing curves live in `registry/kk-theme.css`; durations and keyframes live in
`src/app.css` next to the features that use them.

Three beats cover the site: a control settles in 150ms, an entrance in 300ms, and a stagger step is
60ms. A new animation picks one of the three, or states why it needs its own. The named exceptions
are the hero's per-character cadence, the scroll-driven masks, and the decorative loops (`zzz`,
`hi`).

## Reveal cadence

A staggered reveal is a property of the **container**, not of each child:

```tsx
<div class="kk-cascade">
  <div>first</div>
  <div>second</div>
</div>
```

- `kk-cascade` sets `animation-delay` on children 1–4, then holds the 5th step for everything after.
- The step is `--kk-stagger` (60ms). `createScrollReveal()` applies the same token to items inside a
  revealed section, so a block sequence and an item sequence share one rhythm. Set the token on a
  subtree to retune it; the 404 page tightens it to 20ms.
- The hero is the exception: its command block uses an explicit `[animation-delay:*]` literal and
  `HomeHeroName` sets a per-character delay, because character timing cannot come from a child
  index.
- The page headers, `DocumentSection`, the log list and the project lists all use `animate-rise`,
  not `animate-fade-up`. A fade starts at `opacity: 0`, and the browser does not count an invisible
  element as painted, so the entrance would push LCP to the end of the animation. Rise animates
  `transform` only: the text is painted on the first frame and still settles into place. Use
  `animate-rise` for any container that carries the largest text (list, section, header), never a
  fade. On `/` the hero lede and About block carry no entrance, and the hero name keeps its
  character slide, also transform only.

A filterable list splits the two jobs. The container keeps the arrival (`animate-rise`) and never
replays it; only rows that a filter inserts get `filter-enter`, an opacity transition from
`@starting-style`, so surviving rows do not blink. The `[data-settled]` gate is what keeps the rows
from fading a second time underneath the container's arrival: it is set once after mount, and
`@starting-style` only applies to rows inserted later. Replaying a keyed fade on the whole list
instead makes every toggle press look like a page load and restarts from `opacity: 0` when the
reader clicks twice.

Scroll entrance uses `.reveal-item` plus the `createScrollReveal()` ref callback: the element is
invisible until it enters, then it plays `fade-up` once. It animates transform and opacity only. A
section already scrolled past when its ref attaches is revealed without stagger, because its
observer entry never fires and the reader would meet hidden content on the way back up.

## Scroll edges

`scroll-fade-y` fades a scroll container's edge while there is content past it, and stops at the
end. Two registered custom properties are driven by `animation-timeline: scroll()` and composed into
a `mask-image`. It is position feedback, not time-based motion: nothing moves, the fade tracks the
thumb.

- Build it from longhands. The `animation` shorthand next to `animation-timeline` gets minified into
  one invalid declaration that the browser drops, leaving no animation at all.
- No scroll-timeline support means no mask. A permanent fade on a list that already fits is worse
  than no fade, so the whole utility sits inside `@supports`.

## Navigation

Navigation is a hard cut. The router swaps the page in place and the arriving page plays its own
entrance once: no transition bridges the two documents, and hard loads do not opt into the
cross-document one. A terminal repaints, it does not dissolve. A 150ms crossfade was tried and
removed because it competed with the page composition.

## Reduced motion

The block in `@layer base` clears every animation delay and collapses entrance animations to a
near-zero duration, and turns off `scroll-behavior` under `prefers-reduced-motion: reduce`.
Transitions are narrowed to the properties that still carry meaning (color, background, border,
outline, fill, stroke, opacity) at the reduced-motion transition duration in `src/app.css`, so
movement (`transform`, `scale`, `block-size`) snaps while state and color feedback stay legible.
`kk-cascade` zeroing its delays is belt and braces. `.reveal-item` is forced to `opacity: 1` and
`.hero-char` drops its animation.

- A new animation gets no exemption. The global block covers elements; a rule on a pseudo-element is
  outside its universal selector and carries its own. `.accordion` also carries its own, on the
  `Collapsible` panel. So do `.scroll-fade-y`, `.read-progress`, and `.read-progress-y`, which drop
  their mask and scroll-timeline animation, because the global block does not clear `mask-image`.
- Never hide content behind an animation that reduced-motion cancels. If an element starts at
  `opacity: 0` via a class, it needs the reduced-motion rule that restores it. `.reveal-item` is the
  pattern.

## Theme swap

`applyThemeChange` in `src/core/theme.ts` runs the swap inside a same-document view transition, and
`src/app.css` replaces the default crossfade with a 280ms circular `clip-path` reveal from the
toggle's center, eased with `--ease-out-quart` and scoped to `[data-theme-reveal]`. The reveal
radius covers the farthest viewport corner from the toggle, so no sliver is left. The palette
command passes no origin and reveals from the viewport center. The page is rasterised for that beat,
so the swap never fades every colour individually. Without the API, or under reduced motion, the
update goes through `applyWithoutTransitions`: `disable-transitions` on `<html>` for two frames, no
reveal.

The Sun/Moon icons sit inside the snapshot, so they snap to the incoming state and the reveal
uncovers them. The scoped icon exception runs only on the fallback path, where it keeps the
crossfade alive during the two-frame window. Under `prefers-reduced-motion: reduce` the icons keep
only their reduced-motion opacity/colour transition; the scale and rotation snap.
