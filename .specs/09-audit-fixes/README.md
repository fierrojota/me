# Audit fixes

**Slug:** 09-audit-fixes
**Branch:** main (trunk-based; short-lived `preview/09-audit-fixes` only to get a Vercel preview for AC-4)
**PR:** none (solo repo, no pull requests)
**Merged:** 2026-12-11 (commits c963bec, f000ae2, ffa9cb1)

## Summary

Fixed the defects the 2026-12-10 audit of fierrojota.com found that Lighthouse does not score: content flush against the viewport edge, a mobile menu that was hard to hit and never closed, missing assets served as cached HTML, smooth scrolling that ignored reduced motion, and inconsistent buttons, chips and footer links. Bugs only; identity and motion follow in `10-identity-polish` and `11-motion`.

## Acceptance Criteria

| AC | Description | Status |
|----|-------------|--------|
| AC-1 | Page side margins 16px / 24px, capped at 1280px, no horizontal scroll | ✓ |
| AC-2 | Mobile menu toggle hit area ≥ 44×44 | ✓ |
| AC-3 | Mobile menu spans the width, closes on link and Escape | ✓ (Escape only while focus is inside the menu) |
| AC-4 | Missing `/assets/*` returns 404 | ✓ (404 confirmed on preview; its `Cache-Control` not recorded) |
| AC-5 | One canonical origin, the apex | Repo ✓; apex 200 / `www` 308 pending the owner's switch in Vercel |
| AC-6 | Smooth scroll only without reduced-motion preference | ✓ |
| AC-7 | Buttons, chips and footer links consistent | ✓ |
| AC-8 | Docs name the real domain, stack and projects | ✓ (local only: `PRODUCT.md` and `.specs/README.md` are git-ignored) |
| AC-9 | Quality gates green, P5 fit | ✓; live Lighthouse pending after deploy |

## Files Added / Modified

| File | Change |
|------|--------|
| `packages/ui/src/tokens.css` | new `--page-margin` (16px, 24px from 768px) |
| `packages/ui/src/layout.css` | `.container-max` explicit `min()` width |
| `packages/ui/src/components/{nav.css,Nav.tsx}` | 44×44 toggle, panel padding, close on link click and Escape |
| `packages/ui/src/components/button.css` | no underline on `.btn` links |
| `apps/web/src/pages/home.css` | header/footer margin token, mobile `.nav` static, chip width, footer link targets |
| `apps/web/src/index.css` | smooth scroll gated by `prefers-reduced-motion` |
| `apps/web/src/components/home/Connect.tsx` | GitHub/LinkedIn open in a new tab |
| `apps/web/vercel.json` | SPA rewrite excludes `/assets/` |
| `DESIGN.md` | `page-margin` row in the spacing table |
| `packages/ui/src/components/Nav.test.tsx`, `apps/web/src/pages/HomePage.test.tsx`, `apps/web/src/lib/canonical.test.ts`, `apps/e2e/tests/audit-fixes.spec.ts` | new tests |

## Patterns Introduced

- Page margin lives on `.container-max` (explicit `min()` width), not on sections, so sections keep full-bleed backgrounds.
- A sticky header becomes the mobile panel's containing block by making the nav `position: static` at the app level.
- SPA fallback that never swallows asset requests: negative-lookahead rewrite source in `vercel.json`.

## Test Coverage

- Unit: `pnpm test` (web 47, ui 41)
- E2E (Playwright): `pnpm --filter @me/e2e test` (18, 8 new in `audit-fixes.spec.ts`)
