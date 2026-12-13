# Review Findings — 12-motion-alive
Date: 2026-12-12
Commits: f00ecbd, 5a66e68, d755848 (base 21dd628)

**Verdict: changes-requested** (0 Critical, 2 Major, 5 Minor). The motion is implemented as specified, apart from the four deviations the owner accepted in `qa-report.md`. `useReveal` has no path that leaves a section hidden while it is on screen. TerminalText keeps one readable accessible name, and the pointer glow cleans up after itself. Two things need a small fix before approval:
- MJ1: a transient scrollbar and layout shift in the Builder at 1024×768. This breaks AC-9's "CLS stays 0" at a viewport AC-9 names, and it touches P1.
- MJ2: printed pages are blank for every section that was never scrolled to.

## Constitution

- ✗ P1 — performance-first: CLS goes from 0 to 0.0055 at 1024×768 with classic (non-overlay) scrollbars (MJ1). No new dependency. JS added is +1.2 kB gzip per QA (not re-measured).
- ✓ P2 — simplicity: CSS keyframes, one small hook, no library. Two small leftovers are noted (m2, m3).
- ✓ P3 — web layer only.
- ✓ P4 — accessible markup: headings and the status line expose their final text, read once, even mid-animation (verified with an aria snapshot).
- ✓ P5 — sections still fit once settled. During the entrance the Builder overflows by 10px at 1024×768 (MJ1).
- ✓ P6 — no public claims changed.

## Critical (must fix before approval)

None.

## Major (should fix)

### MJ1 — The Builder's content rise briefly overflows its section at 1024×768: scrollbar and layout shift
- `apps/web/src/pages/home.css:557-559,571-575,590-593` (the 12px rise on `.reveal--content`), together with `.section--snap { overflow-y: auto }` at `home.css:66-70`
- **What:** at 1024×768 the Builder's stats and photo already end 2px above the section's bottom edge (`statsBottom 766`, section bottom 768); they use up the bottom padding. The 12px entrance rise adds 10px of scrollable overflow to the `overflow-y: auto` section for about 300ms. With overlay scrollbars (macOS default, Playwright headless) this cannot be seen. With classic scrollbars (Windows default, or macOS set to "Always show scroll bars"), a 15px scrollbar appears in the section and the Builder content reflows narrower, then back.
- **Scenario:** a Windows visitor with a 1024×768 window scrolls to the Builder. The section shows a scrollbar for about 300ms and its text and stats jump sideways twice.
- **How verified:** Playwright probe sampling `scrollHeight - clientHeight` and `offsetWidth - clientWidth` of `#the-builder` every frame during the entrance. Classic scrollbars were forced with an injected `::-webkit-scrollbar { width: 15px }` and `--hide-scrollbars` removed.
  - At 1024×768: overflow 10px and scrollbar 15px from about 50ms to about 300ms. Accumulated CLS 0.0055, against 0 with overlay scrollbars.
  - No transient overflow in any section at 1024×900, 1100×768, 1152×864, 1200×800, 1280×720, 1280×1024, 1366×768, 1440×900, 1536×864, 1600×900 or 1920×1080. (At 1024×700 the Builder already overflows when settled, which is the P5 fallback and existed before this feature.)
  - The CLS e2e only runs at 1280×720 with hidden scrollbars, so it cannot catch this.
- **Fix:** keep the entrance inside the section's box. The simplest option, in the same spirit as the accepted "headings fade instead of rise" deviation, is a fade-only entrance for the Builder's bottom row at desktop sizes:
  `@media (min-width: 1024px) { [data-reveal='play'] .builder .reveal--content { animation-name: reveal-fade; } }`.
  Record it as a fifth deviation. Alternatively, give the Builder 12px of real slack at 1024×768. Then add an e2e that samples each section's `scrollHeight - clientHeight` during its entrance at 1024×768, 1280×720 and 1440×900 and expects 0. This works with overlay scrollbars too: the probe read 10 with them hidden.

### MJ2 — Printing or saving the page as PDF hides every section not yet scrolled to
- `apps/web/src/pages/home.css:561-563` (`[data-reveal='pending'] .reveal { opacity: 0 }`), `home.css:613-615` (`.terminal-text--running .terminal-text__real { color: transparent }`)
- **What:** the pending state has no print override. Printing does not scroll, so the IntersectionObserver never fires, and Builder, Featured Systems and Connect stay `pending`, which is opacity 0. The status line is also `armed` from mount, so its real text is transparent until it is seen. This is the failure the functional spec's Risks section names ("a bug there hides the page"), reached through a path the e2e does not cover. Before this feature, every section printed.
- **Scenario:** a recruiter opens `/` and uses Print or Save as PDF without scrolling. Page 1 shows the hero. The following pages are blank except the Connect card's border.
- **How verified:** `emulateMedia({ media: 'print' })` after loading `/`: all three sections `pending`, every `.reveal` at opacity 0, the status `.terminal-text__real` at `rgba(0,0,0,0)`. `page.pdf()` produced blank pages 2–3.
- **Fix:**
  ```css
  @media print {
    [data-reveal='pending'] .reveal { opacity: 1; }
    .terminal-text__fx { display: none; }
    .terminal-text--running .terminal-text__real { color: inherit; }
  }
  ```
  Then add one e2e: `emulateMedia({ media: 'print' })` on `/` and expect every `.reveal` at opacity 1.

## Minor (optional)

### m1 — The pointer glow streaks across the page when the pointer re-enters the window
- `apps/web/src/components/home/PointerGlow.tsx:56-58`
- **What:** `onOut` only drops `data-active`. On re-entry `placed` is still true, so the glow lerps from the exit point to the entry point while it fades back in. The result is a band of lit dots sweeping across the page for about 100ms.
- **How verified:** probe left at (120,120), re-entered at (1200,700). Samples: `translate3d(154,64)` at opacity 0, then `(711,363)` at opacity 0.60, then `(918,474)` at 0.91.
- **Fix:** set `placed = false` in `onOut` (next to `delete glow.dataset.active`), so the next move snaps to the pointer.

### m2 — Guards that exist only for jsdom (same pattern as 11-motion M3)
- `apps/web/src/components/home/PointerGlow.tsx:18` (`!window.matchMedia`), `apps/web/src/components/home/TerminalText.tsx:20` (`window.matchMedia?.(…) … ?? false`)
- **What:** every supported browser has `matchMedia`. These branches exist because jsdom does not, and HomePage tests render both components without a stub. Code-style rule: guards only at system boundaries.
- **Fix:** add a no-op `matchMedia` stub (`matches: false`) to `apps/web/src/setup-tests.ts`, next to the IntersectionObserver one, and drop both guards. `TerminalText.test.tsx` and `HomePage.test.tsx` already stub their own when they need `matches: true`.

### m3 — `armed` on the three decoding headings has no visible effect
- `apps/web/src/components/home/Builder.tsx:36`, `FeaturedSystems.tsx:30`, `Connect.tsx:50`
- **What:** while a section is `pending`, its `h2` (`.reveal--lead`) is at opacity 0, so the armed glyph overlay is never seen. When the phase flips to `play`, the overlay appears in the same commit either way. Only the status line (`Connect.tsx:58`) needs `armed`: it is visible before it types. This is speculative code (P2), and it also contradicts DD-4 (see m5).
- **Fix:** drop `armed={phase === 'pending'}` from the three headings and keep it on the status line.

### m4 — Tests that do not fully prove their AC, or are racy
- `apps/e2e/tests/motion-alive.spec.ts:19,32`
  - **What:** `data-reveal` is read once right after `goto`. `useReveal` sets `pending` in a passive effect that flushes after the first commit, so a fast read can see `idle`. This passed 6 of 6 runs here, but the race exists.
  - **Fix:** `await expect(page.locator('#the-builder')).toHaveAttribute('data-reveal', 'pending')`.
- `motion-alive.spec.ts:118-140`
  - **What:** AC-4's "assistive technology reads the final heading text only" is checked only after the decode ends.
  - **Fix:** take an `ariaSnapshot()` of the heading while `.terminal-text__fx` is present. A probe confirmed this works: `heading "HABLEMOS"` with the overlay at `HA<FMT07`.
- `motion-alive.spec.ts:142-151`
  - **What:** AC-5's "within 1.2s" is not asserted; the test only waits up to 3000ms for `data-seen`.
  - **Fix:** record the time of the first typed character and expect `data-seen` within about 1.5s of it.
- `motion-alive.spec.ts:91-102`
  - **What:** AC-3's "leaving reverses it without a jump, even mid-animation" is not asserted.
  - **Fix:** hover, move the mouse away after about 100ms, and assert that the card's `translateY` sits strictly between -4 and 0 on the next frame. A transition that restarts from the end state would fail this.
- `motion-alive.spec.ts:49-64`
  - **What:** the CLS test runs only at the default 1280×720 with hidden scrollbars, so it misses MJ1.
  - **Fix:** the overflow test in MJ1's fix covers this.

### m5 — Spec and doc drift
- `.specs/12-motion-alive/functional-spec.md:16`
  - **What:** AC-1 says "the whole section settles within 900ms", but the heading now decodes for 1100ms (AC-4 was amended; AC-1 was not).
  - **Fix:** amend AC-1 to "settles within 900ms; the heading's decode ends at 1100ms".
- `technical-spec.md:11`, `functional-spec.md:86`, `DESIGN.md:200`
  - **What:** these describe the trigger as "top fifth of the section on screen" and "top quarter visible". With `rootMargin: '0px 0px -20% 0px'` and threshold 0, the section plays when its top crosses 80% of the viewport height. That is a fraction of the viewport, not of the section: on a section twice the screen height, it is about 10% of the section.
  - **Fix:** use "when its top reaches the upper four fifths of the screen" in all three.
- `technical-spec.md` DD-4
  - **What:** DD-4 has no `armed` prop and says "`play` false at mount: overlay removed". The status line contradicts that by design.
  - **Fix:** document `armed`, or drop it from the headings (m3) and document it for the status line only.
- `technical-spec.md:44`
  - **What:** the glyph set lists `_`, but `GLYPHS` (`terminal-frame.ts:1`) omits it. The code is right: underscores stay fixed and never appear as noise.
  - **Fix:** remove `_` from the spec's glyph set.
- `technical-spec.md` DD-5
  - **What:** DD-5 gives the mask as `radial-gradient(circle, #000, transparent 70%)`; the code uses `circle closest-side, #000, transparent`.
  - **Fix:** update DD-5 to match the code.

## What was verified and how

- **Unit tests:** `pnpm --filter @me/web test`: 60 of 60 passed.
- **e2e:** `playwright test motion-alive.spec.ts motion.spec.ts --repeat-each=3`: 90 of 90 passed. I used the dev server already running on :3001; it was not started or stopped by this review.
- **AC-1 / useReveal, stuck-hidden analysis:** I found no path to a section that is `pending` and on screen.
  - The measurement runs in a passive effect, after HomePage's layout-effect hash jump: `/#connect` gives Connect `idle` and Builder `pending` (e2e).
  - The IO has no threshold, so any way the section becomes visible flips it to `play`: wheel, nav-click smooth scroll passing through, instant jump back, Tab focus scroll, find-in-page, resize. The last section, Connect, can always reach the upper 80% band.
  - StrictMode re-runs the effect, re-measures and re-observes, and cleanup disconnects.
  - A reload mid-page restores scroll before the effect measures: at 1440×900 the scroll was restored to 1656 and Builder and Featured Systems stayed `idle` with no animation.
  - Fast wheel to the bottom leaves every section at opacity 1 (e2e).
  - Sections jumped over instantly stay `pending` off screen, the known gap in the technical spec.
- **CSS reveal:**
  - Specificity resolves as intended: the `reveal-rise` name override is (0,2,0) and later; the lead's fade override is later still; cells are (0,3,0).
  - `--reveal-delay` inheritance has no leaks: no `.reveal` element is nested in another one that sets it.
  - `backwards` fill leaves no transform behind.
  - Only opacity and transform animate, plus the documented `background-position` of the glow. No `transition: all` (motion.spec AC-10 test).
- **Card hover and media wrapper:**
  - The hover rules are gated by `(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)`.
  - The `.card` lift and the cell entrance animate different elements.
  - `.project-card__media` takes over `flex: 1; min-height: 0` in the desktop treemap, and the image fills it with `height: 100%`.
  - Hovering each of the five cells at 1024, 1280 and 1440 widths never makes Featured Systems scroll. The nearest clipping ancestor is the section, 151px above the top row.
- **TerminalText:**
  - The real text stays in the DOM and sizes the box. The overlay is `aria-hidden` with `contain: layout paint`.
  - Mid-decode and mid-typing the aria snapshot reads `heading "HABLEMOS"` and `paragraph: esperando conexión entrante...`.
  - A `text` change restarts the run, or shows the new text if done.
  - StrictMode cancels and restarts the rAF loop. Under reduce, `onDone` runs twice in dev StrictMode; `markSeen` is idempotent.
  - Re-renders are bounded: about 40 distinct frames over 1.1s, and identical strings bail out.
  - In forced-colors mode the real text is forced opaque, but Chrome's text backplate hides it under the overlay, so there is no doubled text (screenshot).
  - Centered headings: the Connect headline is one line at 320 and 390 widths, and the overlay box matches the real text box (`72..248` and `107..283`), so start alignment does not jump at the end. Multi-line headings (Featured Systems, and Builder at 320) are start-aligned.
- **Connect status:**
  - The status IO (threshold 1) starts typing and `onDone` sets `data-seen`, so the 5 blinks follow the typing (e2e).
  - The `::after` cursor is hidden with `visibility` while typing, so it causes no shift.
  - With the line only half on screen, the text stays transparent behind the cursor until it is fully on screen, as AC-5 specifies.
- **PointerGlow:**
  - Listeners and rAF are removed on unmount, and the loop stops once settled (within 0.5px).
  - Grid alignment: both layers are fixed, and `background-position: -left -top` puts the tile origin at the viewport origin, the same as `body::before`.
  - Touch and pen input are ignored (`pointerType !== 'mouse'`), and nothing is mounted without hover and a fine pointer, or under reduce (e2e).
  - In forced colors the glow's gradient is dropped, which is fine for a decorative layer.
- **Tests fail on the pre-feature code:** every new e2e reads `data-reveal`, `.terminal-text__*`, `.project-card__media` or `.pointer-glow`, none of which exist at 21dd628. The touch no-lift test is a negative check: it guards the media gate rather than the feature itself.
- **Security:** `review-guide.md` and `review/web.md` contain no secrets.

## Not verified

- Real Windows Chrome: MJ1 was reproduced with forced classic scrollbars in Chromium on macOS.
- JS budget: not rebuilt; QA reports +1.2 kB gzip.
- Live Lighthouse: pending deploy, per `gate-context.md`.
