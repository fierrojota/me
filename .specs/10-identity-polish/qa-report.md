# QA Report — 10-identity-polish
Date: 2026-12-12
Gate: green

## Automated

| Check | Result |
|---|---|
| Lint (oxlint, 3 packages) | 0 warnings, 0 errors |
| Type-check | 3/3 pass |
| Unit — web | 48/48 (9 files) |
| Unit — ui | 41/41 (14 files) |
| e2e (Playwright, chromium) | 28/28; 10 new in `identity-polish.spec.ts` |
| Storybook build | pass |
| Web build | main JS 104.51 kB gzip (was 104.89); CSS 4.01 kB gzip |

## Measured in a local browser

- AC-5: outer card edges meet the heading at 1024, 1280, 1440 and 1920px (before: 12px in on both sides)
- AC-6: no horizontal scroll at 1024–1920px; `html`/`body` `overflow-x: clip`; 1440×900 before/after screenshots differ only in AC-1 to AC-5
- P5: no internal scroll at 1024×768, 1280×720, 1440×900
- AC-7: `social-card.png` 1200×630, 51 KB, served as `image/png`

## Manual (owner, 2026-12-12)

`review/web.md` sections 1–5 and 7 confirmed; section 6 PNG checked, platform preview pending deploy.

## Pending after deploy

- AC-7: share preview on a platform (LinkedIn Post Inspector or a chat)
- AC-9: live Lighthouse — desktop 100×4; mobile median of 3 (system Chrome) ≥ 99 with LCP ≤ 1579 ms baseline
