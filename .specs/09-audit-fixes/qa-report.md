# QA Report — 09-audit-fixes
Date: 2026-12-11
Gate: green

## Test Results

| Stage | Status | Details |
|-------|--------|---------|
| 1. Lint + type-check | ✓ PASS | `pnpm lint`: 0 warnings, 0 errors in @me/web, @me/ui, @me/e2e. `pnpm type-check`: 3/3 tasks successful |
| 2. Unit tests | ✓ PASS | @me/web: 47 tests / 9 files (new: `canonical.test.ts` 4, footer-link assertions in `HomePage.test.tsx`). @me/ui: 41 tests / 14 files, unit + Storybook-as-test (new: 3 in `Nav.test.tsx`) |
| 3. NestJS E2E | N/A | No api layer |
| 4. Flutter integration | N/A | No mobile layer |
| 5. Playwright E2E | ✓ PASS | 18/18 passed, first run, no flakes (new: 8 in `audit-fixes.spec.ts`). CI on branch `preview/09-audit-fixes`: success |
| 6. Visual smoke | ✓ PASS | Storybook: `pnpm --filter @me/ui build-storybook` completed successfully · Widgetbook: N/A |
| 7. Manual checklist | ✓ PASS (user-confirmed) | 7/9 rows confirmed by the owner 2026-12-11; 2 rows can only be closed after deploy (see below) |

## Extra automated checks (mapped to ACs)

| Check | Result |
|-------|--------|
| Local browser measurements at 1440×900, 1280×720, 1024×768, 768×1024, 390×844, 320×640 (AC-1) | PASS: 16px margins below 768px, 24px from 768px; header brand, content and footer share one left edge up to 1328px; content capped at 1280px and centered at 1440px; horizontal overflow 0 at every size |
| P5 fit: `scrollHeight - clientHeight` of the four sections at 1024×768, 1280×720, 1440×900 | PASS: 0 at every size |
| Mobile toggle box and panel at 390px and 320px (AC-2, AC-3) | PASS: toggle 44×44; panel `x = 0`, width = viewport |
| `pnpm --filter @me/web build` (P1) | PASS: main JS 104.89 kB gzip (104.81 before), sentry chunk 37.99 kB gzip unchanged |
| Missing asset on the Vercel preview (AC-4) | PASS, owner-verified: `/assets/does-not-exist.js` returns Vercel's `404: NOT_FOUND` page, not `index.html` |

## Failures

None.

## Notes / open items

- **AC-4 met (2026-12-12):** the first build left the 404 with `cache-control: public, max-age=31536000, immutable` (`vercel.json` headers ignore the status). Fixed in `1b911ee` with phase-based `routes`, the long cache set only in `handle: hit`. Verified on a shared preview and then live: missing `/assets/` file 404 with `public, max-age=0, must-revalidate`; hashed asset 200 with `immutable`; `/` and an unknown path serve the site; favicon keeps its one-day cache; home page security headers identical to before.
- **AC-5 met (2026-12-12):** after the owner switched the primary domain in Vercel, `https://fierrojota.com/` answers 200 without a redirect and `www.fierrojota.com` answers 308 to the apex, keeping the path. The repo side is covered by `canonical.test.ts`.
- **AC-9, Lighthouse:** to be run on the live site after the push to `main`.
- **AC-8 is local only:** `PRODUCT.md` and `.specs/README.md` are git-ignored; the corrections exist on the owner's machine and in no commit.
- Rows 1–3, 6, 7 were also measured by the agent in a local browser; the reduced-motion row rests on the e2e assertion of the computed `scroll-behavior` plus the owner's confirmation.

## Manual Checklist Results

| # | Item | Result |
|---|------|--------|
| 1 | AC-1 Margins at 390 / 768 / 1024 / 1280, shared left edge, no horizontal scroll at 320 | PASS |
| 2 | AC-2 Toggle hit area ≥ 44×44 | PASS |
| 3 | AC-3 Full-width panel; closes on link and Escape; focus back on toggle; no trap | PASS |
| 4 | AC-4 Missing asset → 404 on preview; `Cache-Control` recorded | PASS (404 confirmed; `Cache-Control` recorded 2026-12-12: `public, max-age=0, must-revalidate`, after `1b911ee`) |
| 5 | AC-5 Apex 200, `www` 308 (after owner's switch) | PASS — verified live 2026-12-12 |
| 6 | AC-6 No animated scroll under reduced motion | PASS |
| 7 | AC-7 No underline on CTAs, chips sized to text, footer links 24px and new tab | PASS |
| 8 | AC-8 Docs name `fierrojota.com`, real stack and projects | PASS (local files) |
| 9 | AC-9 lint, type-check, unit, e2e green; P5 fit; Lighthouse 100×4 | PASS for the gates and P5; Lighthouse PENDING — post-deploy |
