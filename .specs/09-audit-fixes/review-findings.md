# Review Findings — 09-audit-fixes
Date: 2026-12-11

Reviewer: separate Opus · high session (the build ran on Fable). Read-only; its only command was oxlint, to confirm the suppression in `Nav.tsx` is needed.

## Constitution check

- **P1:** pass. No new dependency; two inline handlers in `Nav`; main bundle 104.81 → 104.89 kB gzip, Sentry chunk unchanged; no animation added.
- **P2:** pass. One token, one `width` rule, one app-level `position: static`, one rewrite regex, two handlers. No new component or abstraction.
- **P3:** pass. Web layer only.
- **P4:** pass. Toggle 44×44; footer links ≥24px; `<summary>` keeps its native expanded state; Escape returns focus to the toggle; no focus trap.
- **P5:** pass. `scrollHeight - clientHeight = 0` for all four sections at 1024×768, 1280×720, 1440×900.
- **P6:** N/A. No public claim changed.

## Critical (must fix before approval)

None found.

## Major (should fix)

None found.

## Minor (optional)

- `packages/ui/src/components/Nav.tsx:56`: Escape closes the menu only while focus is inside the `<details>` (DD-3). Tapping a non-focusable spot in the open panel (its padding, the gap between links) moves focus to `body`, and Escape then does nothing. The functional spec's edge case says "focus inside the menu", so the code meets its letter; AC-3's bullet reads wider. Fix (preferred, P2): state the limit in the landing-page AC amendment at finish ("Escape closes the menu while focus is inside it"). Alternative: a `document` keydown listener added in `onToggle` while open, which would also remove the `oxlint-disable`.
- `DESIGN.md:113`: the Spacing Scale table still listed `margin | 24px | Page/side margins` and had no row for `--page-margin`. After DD-1 `--spacing-margin` only sizes the dot grid. Fix: add a `page-margin` row and change the `margin` row's usage.

## Category notes (clean)

- **AC conformance, checked in code:** AC-1 (`tokens.css`, `layout.css` `min()` width, header/footer token, no jump between 1280 and 1328px), AC-2 (44×44 grid, −12px end margin keeps the icon on the page margin), AC-3 (`position: static` specificity 0,2,0 beats `.nav`; sticky header is the containing block; per-link close is an accepted deviation from the delegated `<ul>` handler in §5, avoiding a second suppression), AC-4 (negative lookahead valid in Vercel's path-to-regexp; filesystem served before rewrites; no app route under `/assets/`), AC-5, AC-6 (only programmatic scroll has no `behavior`), AC-7 (no author rule re-adds underlines; every `_blank` in `apps/web/src` has `rel`).
- **Tests:** every new e2e assertion would have failed before the change; the "Escape while closed" unit test is not vacuous; `canonical.test.ts` asserts a non-empty match. Flakiness risk low.
- **`oxlint-disable-next-line` in `Nav.tsx`:** needed (without it oxlint reports `no-noninteractive-element-interactions` on `<details>`), single-line, reason stated. Wrappers would hit the same or a sibling rule.
- **Other consumers of changed `packages/ui` code:** `.container-max` (Section, Connect, Grid story), `.btn` on `<button>` (no effect), `Nav` story (decorator padding absorbs the −12px margin). Breakpoints match existing ones.
- **Speculative code:** none. **Security:** no secrets in spec docs; CSP and headers unchanged.

## Verdict

**approved** (2026-12-11).

Resolution: DESIGN.md Minor fixed in `ffa9cb1` (docs only, no test impact). Escape-scope Minor resolved by documentation: the limit is stated in the landing-page AC amendment at `/j-flow-finish`.
