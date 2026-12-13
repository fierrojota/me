# Technical Spec — 12-motion-alive

## Design decisions

### DD-1 Reveal state per section (AC-1, AC-7)
New hook `apps/web/src/hooks/useReveal.ts`: `useReveal(ref) → 'idle' | 'pending' | 'play'`.
- Runs in a passive `useEffect`, so it runs after HomePage's layout effect (the instant hash jump);
  positions are final when it measures.
- If the section intersects the viewport at that moment: stays `idle` (no hidden state, no animation).
- Otherwise: `pending`, and one IntersectionObserver (`rootMargin: '0px 0px -20% 0px'`, threshold 0)
  flips it to `play` once, then disconnects: it fires when the section's top edge reaches 80% of the viewport height.
- Sections render `data-reveal={phase}`. CSS hides items only under `[data-reveal='pending']`,
  so no JS = `idle`-equivalent markup = everything visible.
- Used by Builder, FeaturedSystems (through `Section`, which now takes `ref` and `reveal` props)
  and Connect (hand-rolled section, attribute set directly).

### DD-2 Choreography (AC-1, AC-2)
Items carry `.reveal` plus a `--reveal-delay`:
| Item | Delay | Motion |
|---|---|---|
| h2 (lead) | 0 | opacity 0→1, 600ms `--ease-out`; no rise (built: text changing inside a rising element counts as CLS) |
| subcopy / quote / facts | 100ms | opacity, 12px, 500ms |
| content (Builder photo + stats, Connect actions) | 200ms | opacity, 12px, 500ms |
| project cells, by weight rank | 200, 290, 360, 420, 470ms | opacity, 16px, 400ms |
Last end = 870ms ≤ 900. Keyframes with `animation-fill-mode: both`, started by
`[data-reveal='play'] .reveal`. Rank comes from sorting `projects` by weight in FeaturedSystems.
Reduced motion: same timeline, opacity only (`reveal-fade` keyframes).

### DD-3 Card hover (AC-3)
New wrapper `.project-card__media` (overflow: clip) around the image takes over the image's flex
sizing. Under `(hover: hover) and (pointer: fine)` and `prefers-reduced-motion: no-preference`:
`.project-card-cell:hover .card { transform: translateY(-4px) }` 200ms `--ease-out`;
`.project-card-cell:hover .project-card__image { transform: scale(1.04) }` 400ms `--ease-out`.
CSS transitions (not keyframes), so leaving mid-way retargets without a jump. Entrance animates
the cell, hover the card inside it: no transform conflict.

### DD-4 TerminalText (AC-4, AC-5)
New `apps/web/src/components/home/TerminalText.tsx`: `<TerminalText text mode="decode"|"type"
play onDone?>`. Renders the real text in a span (stays in the DOM, sized normally, `color:
transparent` while running) and an `aria-hidden` overlay span (`position: absolute; inset: 0;
overflow: clip`) with the animated string. Box size comes from the real text, so no layout shift;
assistive tech reads the real text once.
- decode: 1100ms rAF loop (600ms in the first build; raised after owner review); resolved prefix = progress × length; unresolved chars swap every 50ms
  among `A–Z 0–9 # / < >`; `_` and spaces stay fixed.
- type: one char per 40ms (status line ~30 chars ≈ 1.2s) with a block cursor in the overlay.
- `armed` (status line only): before `play`, shows the starting frame (empty line plus cursor)
  instead of the final text, so the line does not flash whole before typing.
- When done (or under reduced motion, or `play` false at mount): overlay removed, real text
  colored, `onDone` called.
Headings: Builder, Featured Systems and Connect `h2` wrap their text in `TerminalText decode`,
`play = phase === 'play'`. Status: Connect's existing observer (11-motion) starts `type`;
`data-seen` (5 blinks) is now set in `onDone`, so the blink follows the typing.

### DD-5 Pointer glow (AC-6)
New `apps/web/src/components/home/PointerGlow.tsx`, rendered by HomePage: one fixed
`div.pointer-glow` (`aria-hidden`, `pointer-events: none`, 320×320, z-index -1 above the dot grid),
background = the same dot grid in `--primary-container` (1.5px dots), `mask-image:
radial-gradient(circle closest-side, #000, transparent)`.
- Mounts its listeners only if `matchMedia('(hover: hover) and (pointer: fine)')` and no reduced motion.
- `pointermove` (passive) stores the target; a rAF loop lerps (factor 0.18) and writes
  `transform: translate3d(x-160px, y-160px, 0)` plus `background-position: -(x-160)px -(y-160)px`
  so the lit dots sit exactly on the grid; the loop stops when settled.
- Opacity 0→1 (200ms) on first move; `0` when the pointer leaves the document.
- Cost: one 320px layer repaint per moving frame, no full-screen mask.

### DD-6 Docs (AC-8)
DESIGN.md Motion: table gains reveal, card wave, card hover, decode, typing, pointer glow rows;
"Never moves" loses sections on scroll and project images, and the ambient rule names the
pointer glow as the one exception (owner decision, 2026-12-12; Hallmark gate 11 overridden).

## Tests
- Unit: `useReveal.test.ts` (idle when in view, pending → play with mocked IO, one-shot);
  `TerminalText.test.tsx` (real text always present and readable, overlay `aria-hidden`,
  onDone fires, reduced motion skips).
- New e2e `motion-alive.spec.ts`:
  - top load: Builder `pending` with items at opacity 0; after scrolling in, `play`, all items opacity 1 within 1s
  - `/#connect` load: Connect `idle`, visible at once; Builder still `pending`
  - wheel-scroll fast to the bottom: every section's text ends at opacity 1
  - card cells' animation-delays follow weight rank; last ends ≤ 900ms
  - hover: card translateY -4px, image scale 1.04; touch profile: neither
  - decode: overlay text differs from the heading mid-way, h2 box height constant, accessible name = final text
  - typing: overlay grows, full text by 1.3s, then `data-seen`
  - glow: mouse move puts `.pointer-glow` at opacity 1 near the pointer; touch: no listeners, opacity 0
  - reduced motion: no translate in any reveal animation, headings and status final at once, no glow
  - CLS: layout-shift sum 0 while scrolling top to bottom
  - P5 fit and card text fit at 1024, 1280, 1440, 1920 (existing tests + clip probe)
- Update `motion.spec.ts` cursor test: blink now starts after typing.

## Files to touch
| File | Change | AC |
|---|---|---|
| `apps/web/src/hooks/useReveal.ts` (+test) | new | AC-1, AC-7 |
| `apps/web/src/components/home/TerminalText.tsx` (+test) | new | AC-4, AC-5, AC-7 |
| `apps/web/src/components/home/PointerGlow.tsx` | new | AC-6, AC-7 |
| `apps/web/src/components/home/Section.tsx` | `ref`, `reveal` props | AC-1 |
| `Builder.tsx`, `FeaturedSystems.tsx`, `Connect.tsx` | hook, `.reveal` items, TerminalText | AC-1, AC-2, AC-4, AC-5 |
| `ProjectCard.tsx` | `.project-card__media` wrapper | AC-3 |
| `apps/web/src/pages/HomePage.tsx` | render PointerGlow | AC-6 |
| `apps/web/src/pages/home.css`, `apps/web/src/index.css` | reveal, hover, glow, terminal styles | AC-1–AC-7 |
| `DESIGN.md` | Motion | AC-8 |
| `apps/e2e/tests/motion-alive.spec.ts` (new), `motion.spec.ts` | tests | AC-1–AC-9 |

## Known gaps / risks
- A section jumped over instantly (End key, scrollTo) stays `pending` until it is scrolled back
  into view; it is off screen meanwhile, so nothing visible is hidden.
- The media wrapper changes card layout; P5 and text-fit probes rerun before QA.
- JS budget (AC-9 < 2 kB gzip) measured at build; TerminalText's glyph loop is the largest piece.
