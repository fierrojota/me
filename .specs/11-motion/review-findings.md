# Review Findings — 11-motion
Date: 2026-12-12
Commit: bf9939b (parent 80584dc)

**Verdict: approved** (0 Critical, 0 Major, 8 Minor). Every AC and DD is implemented as written. Nothing out of scope. The motion meets Emil's bar: his exact tokens, press feedback at 0.97 with a 160ms ease-out, hover gated, fades kept under reduce, and over-300ms durations only on the one-time hero, which DD-2 justifies. The Minors are worth a short follow-up, M1 first because it is an accessibility regression.

## Critical (must fix before approval)

None.

## Major (should fix)

None.

## Minor (optional)

### M1 — Forced-colors mode loses the only emphasis on "PROCESO A TODO"
- `apps/web/src/pages/home.css:85-94`
- **What:** the underline is now a `linear-gradient` background. In forced-colors mode Chromium drops non-url background images, and the lime color is forced to the system text color, so nothing marks the phrase any more. Before this change, the `text-decoration: underline` survived forced colors.
- **Scenario:** a Windows High Contrast user loads `/`. The headline reads as plain text and the one highlighted phrase is gone.
- **How verified:** Playwright with `emulateMedia({ forcedColors: 'active' })` at 1440×900. Computed `background-image: none` and `text-decoration-line: none` (screenshot `underline-forced.png`). With the old rule injected, `text-decoration-line: underline` and the underline renders (`underline-forced-old.png`).
- **Fix:** `@media (forced-colors: active) { .hero__highlight { text-decoration: underline; text-underline-offset: 8px; } }`.

### M2 — The cursor starts blinking before it is on screen on phones
- `apps/web/src/components/home/Connect.tsx:15-23`
- **What:** the observer watches the whole section at threshold 0.5. On phones the status line sits below the section's midpoint, so `data-seen` is set while the cursor is still below the fold. This contradicts the code comment ("blinks when someone is there to see it").
- **Scenario:** at 390×844 the status is 276px into a 509px section. `data-seen` flipped at ratio 0.51 with the status not visible. At 320×568 the status is 321px into 569px, and it also flipped at 0.51 with the status not visible. A visitor who stops scrolling there sees none of the 5 blinks; a slow scroller misses the first ones.
- **How verified:** Playwright scrolled in 10px steps and recorded the ratio and the status position when `data-seen` appeared. Also checked: with only a 20px sliver of the section visible, `data-seen` is not set (Chromium), and the section can reach 0.5 at every tested viewport (max section height 569px, landscape 844×390 max ratio 0.81). So the "can it ever reach 0.5" risk does not occur.
- **Fix:** observe the `.connect__status` element (a ref on the `<p>`) with `threshold: 1` and set `data-seen` on the section. Optionally also check `entry.intersectionRatio >= threshold` rather than only `isIntersecting`. Only Chromium was tested here, and the spec semantics of `isIntersecting` are looser than Chromium's.

### M3 — A guard that only exists for the test environment
- `apps/web/src/components/home/Connect.tsx:14`
- **What:** `typeof IntersectionObserver === 'undefined'` is a defensive branch that DD-8 does not describe. Every supported browser has IntersectionObserver. The branch exists because jsdom lacks it: `setup-tests.ts` has no stub (checked with grep), and the other HomePage tests render Connect unstubbed. Code-style rule: guards only at system boundaries.
- **Scenario:** none in production. The cost is a dead code path, plus a comment documenting a fallback no visitor gets.
- **Fix:** stub `IntersectionObserver` once in `apps/web/src/setup-tests.ts` (a no-op class), then drop the `typeof` check and its comment line.

### M4 — `ready` in the effect deps re-measures with the transition already on
- `packages/ui/src/components/Nav.tsx:42,51`
- **What:** flipping `ready` re-runs the layout effect, which measures again and calls `setIndicator` in the same commit that adds `nav__indicator--ready`. Any layout change between the first measure and the next frame (for example a font swap) is animated on load, against AC-7.
- **Scenario:** on a plain load of `/` at 1440×900 a `transitionrun` fired on the indicator in 3 of 3 runs: `scaleX(134.422)` to `scaleX(134.406)`, together with `document.fonts` `loadingdone`. Here the change was sub-pixel and invisible. A larger metric change landing in that window would visibly grow or slide the indicator on first paint.
- **How verified:** Playwright init script with a MutationObserver plus a `transitionrun` listener that logs the keyframes (`probe2.log`).
- **Fix:** call `requestAnimationFrame(() => setReady(true))` unconditionally on a successful measure (`setReady(true)` is a no-op once true) and drop `ready` from the deps (`[activeTo, links]`). A second effect gated on first placement also works. Either way, measuring no longer depends on `ready`.

### M5 — AC-7 not met when the page loads with a hash
- `packages/ui/src/components/Nav.tsx:42` and `apps/web/src/pages/HomePage.tsx:13-16`
- **What:** on `/#connect` or `/#featured-systems`, the active section is computed as `#init` before the hash `scrollIntoView` (smooth scroll, `index.css:8`). The indicator is placed under 00, becomes ready one frame later, then slides through each section as the smooth scroll passes.
- **Scenario:** loading `/#connect` at 1440×900 produced 4 indicator `transitionrun`s in about 650ms (`/#featured-systems`: 3). AC-7 says "On page load it appears under the active link without animating". This existed before the change too, when the transition was always on, so it is not a regression.
- **Fix:** amend AC-7 to say a hash landing follows the smooth scroll, which is spatially consistent and arguably right. Alternatively, defer `ready` until the initial hash scroll ends (`scrollend`) so the indicator jumps there once.

### M6 — `fill-mode: both` keeps a transform on the hero after the entrance
- `apps/web/src/pages/home.css:127,131,136`
- **What:** after the entrance, `.hero__headline`, `.hero__subcopy` and `.hero__ctas` keep computed `transform: matrix(1, 0, 0, 1, 0, 0)` (not `none`), with animations `finished` and fill `both`. That permanently makes each one a stacking context and a containing block for fixed or absolute descendants.
- **Scenario:** nothing breaks today. The CTA `:active` scale lives on the child `.btn` and works; focus outlines render. Any later absolutely or fixed positioned child, or a z-index on hero content, would resolve against these wrappers.
- **How verified:** computed style and `getAnimations()` read after 1.2s (`probe3`).
- **Fix:** use `backwards` instead of `both`. The keyframes only define `from`, so the forward fill adds nothing visible. The no-JS end state stays visible, because once the animation ends the underlying values apply. The same applies to the reduce variant at `home.css:148`.

### M7 — Docs say only transform and opacity animate, but the card border also eases
- `DESIGN.md:190`, `.specs/11-motion/functional-spec.md` (AC-10, second bullet)
- **What:** both state "only `transform`, `opacity` and the underline's `background-size` animate". AC-5, DD-5, the DESIGN.md table two lines below, and `home.css:301` all add a `border-color` transition, which is paint-only, not compositor-only.
- **Scenario:** a future change cites the Motion section to reject or justify a color transition, and the rule and the table disagree.
- **Fix:** add "and the project card `border-color`, 150ms on hover" as a second exception in DESIGN.md, and amend AC-10 at finish.

### M8 — Some assertions do not test their AC
- `apps/e2e/tests/motion.spec.ts:105-106`
  - **What:** "closing is instant" only uses `toBeHidden()`, which auto-waits up to 5s. It passed before the change and would pass with an animated close.
  - **Fix:** right after `Escape`, assert synchronously that the panel is not visible (`el.checkVisibility()` is false in a single `evaluate`) and that `el.getAnimations()` is empty.
- `apps/e2e/tests/motion.spec.ts:48-53`
  - **What:** "the CTAs are clickable" clicks after `waitForTimeout(1000)`, so it never tests AC-2's "never blocks a click" during the entrance.
  - **Fix:** click right after `goto`, while `.hero__ctas` is still mid-animation.
- `apps/e2e/tests/motion.spec.ts:110-117`
  - **What:** AC-7's "appears without animating" is not asserted in a real browser. The test only checks that the class and the 250ms duration exist after load.
  - **Fix:** a `transitionrun` listener on `.nav__indicator` added via `addInitScript`, expecting no events on a plain load of `/`. This would currently catch M4.
- `apps/web/src/pages/HomePage.test.tsx:172`
  - **What:** the test name says "once half of it is on screen", but the mock ignores the options, and nothing asserts the threshold the observer is built with.
  - **Fix:** capture the constructor's options and assert them, or rename the test.
- `apps/e2e/tests/motion.spec.ts:120-130`
  - **What:** AC-8's "hidden from screen readers" and "then stays solid" are not asserted.
  - **Fix:** assert the status's accessible text equals the copy (`ariaSnapshot` gives `paragraph: esperando conexión entrante...`, verified) and that the animation has no fill (it ends at opacity 1).

## What was verified and how

- **Lint, type-check, unit tests:** `pnpm -r --filter @me/web --filter @me/ui --filter @me/e2e lint` and `type-check` exit 0. Unit tests: ui 43 of 43, web 49 of 49 passed (`checks.log`).
- **e2e:** the full Playwright suite passed, 41 of 41 (motion.spec 13 of 13), against a local dev server I started and stopped.
- **Storybook build:** `storybook build -o <scratch>/sb-out` succeeded.
- **AC-1:** tokens are verified in `tokens.css:111-112` against Emil's STANDARDS values. Every new transition and animation reads `--ease-out` or `--ease-in-out`; the only `steps(1)` is the cursor, by design.
- **AC-2 and DD-2:** 600/500/500/400ms with delays 0/100/180/450 (ends at 850ms). The h1 has no opacity keyframe. Measured on load at 390×844, 1024×768, 1280×720 and 1440×900:
  - the LCP entry is `H1.hero__headline` at about 132ms (dev server, not Lighthouse);
  - the hero shows no transient overflow at any of those viewports (`scrollHeight - clientHeight` sampled every 100ms stayed 0).
- **Underline:** at 320, 390 and 1440 the new strip sits at the same height as the old 8px-offset underline and is slightly thinner (0.06em, 1.9px at 32px). At 390 it draws across the line break. Screenshots `underline-new-*.png` and `underline-old-*.png`.
- **AC-3:**
  - the hero is 772px tall and ends exactly at 844; the Builder image top is 907 at 390×844;
  - with the min-height removed the image top is 706.5 (390×844) and 639.4 (412×823), so the AC-3 e2e would have failed before the change;
  - CLS measured 0.00198 with the change vs 0.00174 with the min-height removed. In both cases this is one font-swap shift of the hero container, negligible, and 0 at the desktop sizes.
- **AC-4:** after a 60ms tap the button reads `scale(0.9906)`, so the transition retargets rather than restarting.
- **AC-5:** the transition is gated by `(hover: hover) and (pointer: fine)`; the focus outline has no transition.
- **AC-6:** 7 toggles 30ms apart end open, with opacity 1, transform none and no running animation, so the panel never sticks half visible. On desktop `[open]` cannot match, because the rule sits inside `max-width: 767px`, where `display: contents` would also apply.
- **AC-7 and the Nav `ready` state:**
  - StrictMode double-invoke is safe: cleanup cancels the frame and the re-run schedules a new one;
  - an `activeTo` change before the first frame is handled the same way;
  - a resize before ready overwrites `frame`, so only the last id is cancelled, which is harmless because the result is always `setReady(true)`;
  - see M4 and M5.
- **AC-8:**
  - the observer disconnects on first sight and in cleanup;
  - a `/#connect` landing on a phone sets `data-seen` and runs `cursor-blink`;
  - the accessible text of the status is unchanged (aria snapshot);
  - `steps(1)` across the 0→50%→100% keyframes gives 0.5s on and 0.5s off, 5 times, then no fill, so it ends solid.
- **AC-9:** read every rule under `prefers-reduced-motion`. Under reduce:
  - the h1 has no animation;
  - subcopy and CTAs only fade (`hero-fade`);
  - the underline stays at 100% with no animation;
  - the `.btn` has no transition and the `:active` scale sits inside the no-preference block;
  - the menu animation name becomes `nav-panel-fade` (opacity only);
  - the indicator transition is only under no-preference;
  - the cursor animation is only under no-preference.

  Nothing translates or scales under reduce. The e2e reduced-motion tests confirm the computed values.
- **P1:** the only non-compositor animations are the one-time 400ms `background-size` (accepted in the technical spec) and the hover `border-color` (M7). No JS animation and no new dependency. The h1 never changes opacity, so LCP is not delayed.
- **Emil craft:**
  - the 100ms first stagger gap is above his 30–80ms guidance. It was a deliberate DD-2 choice and the owner confirmed it reads as one wave, so it is not flagged;
  - the keyframe menu entry is acceptable because closing is instant and fast toggles do not stick.
- **Security:** grepped `.specs/11-motion/review-guide.md` and `review/*.md`; neither contains secrets.

## Not verified

- **iOS Safari:** `:active` on `<a class="btn">` may not fire without a touch listener, which would affect AC-4 on iPhone. Only Chromium is installed.
- **IntersectionObserver in Firefox and WebKit:** `isIntersecting` semantics there were not tested (see the M2 fix).
- **Live Lighthouse:** the mobile and desktop scores in AC-10 are pending deploy, per gate-context.

## Resolution (2026-12-12)

| Finding | Outcome |
|---|---|
| M1 forced colors drop the underline | Fixed: `@media (forced-colors: active)` falls back to `text-decoration: underline` |
| M2 cursor blinks while the status line is below the fold | Fixed: observe `.connect__status` at threshold 1 |
| M3 `typeof IntersectionObserver` guard exists only for jsdom | Fixed: no-op stub in `setup-tests.ts`; guard removed |
| M4 `ready` in effect deps re-measures with the transition on | Fixed: scheduled once via a ref; deps back to `[activeTo, links]`. New e2e counts `transitionrun` on load: fails 2 of 3 runs on bf9939b, passes 3 of 3 after |
| M5 `/#connect` load slides the indicator through sections | Not fixed: predates this feature (scroll-driven active section). Recorded as a known gap |
| M6 `fill-mode: both` leaves held transforms | Fixed: `backwards` |
| M7 `border-color` not listed as an animated property | Fixed in DESIGN.md Motion and functional-spec AC-10 |
| M8 weak tests | Fixed: instant close asserted within 50ms; CTA clicked while the entrance runs; indicator no-animation-on-load test; observer target and threshold asserted; cursor hidden from the accessibility tree |

Checks after fixes: lint 0 warnings, type-check 3/3, unit web 49/49 and ui 43/43, e2e 44/44.
