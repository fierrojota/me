# Technical Spec — 13-parallax-glass

## Design decisions
- **DD-1 CSS scroll-driven animation, no JS.** `view-timeline: --section block` on every `.section`; layers use `animation-timeline: --section; animation-range: cover`. A plain `view()` on a layer would resolve to its nearest scroll container, which on desktop is the section itself (`overflow-y: auto`) and never scrolls. Named timeline avoids it. Gated by `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. P1, P2.
- **DD-2 One `<Backdrop />`, no props.** Three empty `span`s in an `aria-hidden` wrapper. Per-section colour and position are CSS rules keyed on the section class (`.hero`, `.builder`, `.featured-systems`, `.connect`). `Section` gets a `backdrop` boolean; Connect (hand-rolled, DD-38) renders `<Backdrop />` itself.
- **DD-3 Wrapper clips.** `.backdrop { position: absolute; inset: 0; z-index: -1; overflow: clip }`, `.section { position: relative; isolation: isolate }`. Layers are pushed out of bounds by the parallax; clipping in the wrapper keeps the section from growing its last-resort scrollbar.
- **DD-4 Colour from tokens only.** `color-mix(in srgb, var(--token) N%, transparent)` radial gradients, no hex, no `filter: blur` (gradients are cheaper to paint). Layers sit behind the glass cards, whose `backdrop-filter` re-blurs per scroll frame: five cards, accepted.
- **DD-5 Builder photo.** `scale(1.14)` with `translateY(±6%)`: 6% is below the 7% the scale adds per side, so no edge shows.
- **DD-6 Gradient and contrast tooling.** Mesh lives in a pseudo-free element (the wrapper), not on `body`/section backgrounds, so axe still resolves the section's flat colour (same reason as `body::before`).

## Files
| File | Change |
|---|---|
| `apps/web/src/components/home/Backdrop.tsx` (+ test) | new |
| `apps/web/src/components/home/{Section,Hero,Builder,FeaturedSystems,Connect}.tsx` | `backdrop` prop / render |
| `apps/web/src/pages/backdrop.css` | layers, parallax, glass; imported by `HomePage.tsx` |
| `apps/web/src/pages/HomePage.test.tsx` | four backdrops |
| `apps/e2e/tests/parallax-glass.spec.ts` | new, 26 tests |
| `apps/e2e/tests/font-fallback.spec.ts` | waits only for time-based animations (scroll-driven ones never finish) |
| `DESIGN.md` | Shapes, Elevation, Motion |

## Tasks
| ID | Task | AC |
|---|---|---|
| ui-1 | Backdrop component and Section prop | AC-1 |
| ui-2 | Parallax CSS (layers, photo, reduced motion) | AC-2 |
| ui-3 | Glass cards and mesh | AC-3, AC-4 |
| ui-4 | DESIGN.md | AC-6 |
| ui-5 | Unit and e2e tests | AC-1..AC-5 |
