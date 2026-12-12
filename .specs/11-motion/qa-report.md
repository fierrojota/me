# QA Report — 11-motion
Date: 2026-12-12
Gate: green

## Automated

| Check | Result |
|---|---|
| Lint (oxlint, 3 packages) | 0 warnings, 0 errors |
| Type-check | 3/3 pass |
| Unit — web | 49/49 |
| Unit — ui | 43/43 |
| e2e (Playwright, chromium) | 41/41; 12 new in `motion.spec.ts` |
| Storybook build | pass |
| Web build | main JS 104.68 kB gzip (+0.17); CSS 4.49 kB gzip (+0.48) |

## Measured in a local browser

- AC-2: six frames of the entrance (0, 150, 300, 500, 650, 850ms): headline visible from frame 0, subcopy then CTAs, underline drawn line by line, done at 850ms
- AC-3: at 390×844 the first screen is the hero only; the Builder photo starts below
- P5: no internal scroll at 1024×768, 1280×720, 1440×900; no horizontal scroll 1024–1920px

## Manual (owner, 2026-12-12)

`review/web.md` sections 1–8 confirmed.

## Pending after deploy

- AC-3 / AC-10: live mobile Lighthouse — LCP element is the headline; performance median of 3 (system Chrome) ≥ 99
- AC-10: desktop 100×4
