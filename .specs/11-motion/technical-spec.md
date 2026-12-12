# Technical Spec — 11-motion

## Approach

CSS transitions and keyframes reading two easing tokens. Two small JS touches: the nav indicator
enables its transition after the first measurement, and Connect marks itself seen once so the
cursor blinks when it is on screen. No library.

## Design decisions

### DD-1 Tokens [AC-1]

`tokens.css`: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`.
Durations stay literal per rule (one use each). DESIGN.md › Motion: tokens, the table of what moves
and why, the rejected list.

### DD-2 Hero timeline [AC-2] (from Emil's `choreograph`)

| Element | Role | Starts | Duration | Motion | Relationship |
|---|---|---|---|---|---|
| h1 | Lead | 0ms | 600ms | translateY(12px) → 0, no opacity | — |
| Subcopy | Support | 100ms | 500ms | opacity 0→1 + translateY(8px) | overlaps h1 |
| CTAs (both) | Support | 180ms | 500ms | opacity 0→1 + translateY(6px) | one beat, overlaps subcopy |
| Lime underline | Decoration | 450ms | 400ms | background-size 0%→100% | lands as the h1 settles |
| Section, background | Static | — | — | — | — |

- Gaps shrink (100 then 80ms) on purpose: `choreograph` forbids uniform staggers. The functional
  spec's 80/140ms were the first sketch; this timeline replaces them.
- `@keyframes` with `animation-fill-mode: both` and `--ease-out`; pure CSS, so it plays on mount only
  (the hero never remounts) and needs no script to end visible (Hallmark 62).
- Underline: `text-decoration` becomes a `linear-gradient(currentColor)` background on
  `.hero__highlight`, `background-position: 0 100%`, `background-repeat: no-repeat`; the default
  `box-decoration-break: slice` makes one strip across line breaks, so it draws line by line.
  Thickness and offset tuned to match today's underline.

### DD-3 Mobile hero height [AC-3]

`@media (max-width: 1023px) { .hero { min-height: calc(100svh - var(--site-header-height)); } }`;
`.hero` already centers its column.

### DD-4 Press [AC-4]

`button.css`: `.btn { transition: transform 160ms var(--ease-out); }`,
`.btn:active { transform: scale(0.97); }`, both under `prefers-reduced-motion: no-preference`.
A transition, not a keyframe, so fast taps retarget.

### DD-5 Card border [AC-5]

`home.css`: `@media (hover: hover) and (pointer: fine) { .project-card-cell .card { transition: border-color 150ms var(--ease-out); } }`.
The focus outline has no transition.

### DD-6 Menu entry [AC-6]

`nav.css` (≤767px): `.nav__disclosure[open] > .nav__collapsible { animation: nav-panel-in 200ms var(--ease-out); }`,
keyframes from `opacity: 0; transform: translateY(-8px)`. The animation starts each time `[open]` is
set; closing hides the content at once. Keyframes, not `@starting-style`: the panel never goes
through `display: none` inside `<details>`, so `@starting-style` would not fire. Every browser
animates it, so AC-6's fallback bullet does not arise.

### DD-7 Nav indicator [AC-7]

`Nav.tsx`: `const [ready, setReady] = useState(false)`; after the first measurement,
`requestAnimationFrame(() => setReady(true))`; the indicator gets `nav__indicator--ready`.
`nav.css`: transition `transform 250ms var(--ease-in-out)` only on `.nav__indicator--ready`
(reduced-motion gate kept).

### DD-8 Cursor [AC-8]

`Connect.tsx`: one `IntersectionObserver` (threshold 0.5) sets `data-seen` on the section and
disconnects. `home.css`: `.connect__status::after` is a 0.6em × 1em `currentColor` block (empty
`content`, so screen readers skip it); `.connect[data-seen] .connect__status::after { animation: cursor-blink 1s steps(1) 5; }`.
Ends solid.

### DD-9 Reduced motion [AC-9]

Movement lives under `prefers-reduced-motion: no-preference`. Under `reduce`: hero subcopy and CTAs
fade in together with no delay and no translate; h1 static; underline at 100% with no animation;
no press scale, no menu slide (fade only), indicator jumps, cursor solid.

## Tests

- Unit: `Nav.test.tsx` (indicator gets `--ready` only after the first frame); `HomePage.test.tsx`
  (Connect sets `data-seen` when intersecting, with a mocked observer).
- New `apps/e2e/tests/motion.spec.ts`:
  - h1 `opacity` is 1 at first frame and its `animation-name` is the rise
  - subcopy and CTA delays 100 / 180ms, all entrance animations end ≤ 850ms
  - underline `background-size` reaches 100%
  - at 390×844 and 412×823 the Builder photo top is below the viewport
  - `.btn` transition is `transform 160ms`, and `:active` scale is 0.97
  - card border transition 150ms
  - open menu runs `nav-panel-in`
  - indicator has no transition at first paint and has it after
  - cursor `animation-iteration-count` is 5 once Connect is in view
  - with `reducedMotion: 'reduce'` no transform animates and the underline is drawn
  - no `transition: all` anywhere in the built CSS

## Files to touch

| File | Change | AC |
|---|---|---|
| `packages/ui/src/tokens.css` | easing tokens | AC-1 |
| `packages/ui/src/components/button.css` | press | AC-4, AC-9 |
| `packages/ui/src/components/nav.css` | menu entry, indicator ready | AC-6, AC-7, AC-9 |
| `packages/ui/src/components/Nav.tsx` (+ test) | ready state | AC-7 |
| `apps/web/src/pages/home.css` | hero entrance, underline, mobile hero, card border, cursor | AC-2, AC-3, AC-5, AC-8, AC-9 |
| `apps/web/src/components/home/Connect.tsx` (+ test) | `data-seen` | AC-8 |
| `DESIGN.md` | Motion section | AC-1 |
| `apps/e2e/tests/motion.spec.ts` | new | AC-2–AC-10 |

## System spec update at finish

Append `11-motion`; amend landing-page 04 AC-13 (hero fills the first screen on phones too) and 09
AC-6 notes (reduced-motion variants).

## Known gaps / risks

- `background-size` is not composite-only; it runs once for 400ms over the phrase. Accepted.
- Mobile LCP gain from DD-3 is confirmed only on the live site after deploy.
