# QA Report — 12-motion-alive
Date: 2026-12-12
Gate: green

## Automated

| Check | Result |
|---|---|
| Lint (3 packages) | 0 warnings, 0 errors |
| Type-check | 3/3 |
| Unit web | 60/60 |
| Unit ui | 43/43 |
| e2e | 64/64 (17 in `motion-alive.spec.ts`, after review fixes) |
| Storybook build | OK |
| JS bundle | +1.2 kB gzip (budget 2 kB) |

## Measured in a local browser (production build)

- P5 fit and card text fit at 1024×768, 1280×720, 1440×900, 1920×1080 and 390×844: no clipping, no horizontal scroll.
- CLS 0 while jumping through all three sections (e2e).
- Pointer glow: 300 frames while sweeping the mouse at 1440×900, p95 frame 8.4ms, no long animation frames.

## Manual (owner, 2026-12-12)

`review/web.md` sections 1–8 confirmed. One change asked: the heading decode read too fast at 600ms; raised to 1100ms (`d755848`, AC-4 amended).

## Deviations from the technical spec

- Section headings fade in place while decoding instead of rising 16px: text that changes inside a rising element counts as a layout shift in Chrome.
- Decode overlay is start-aligned, also in centered headings, for the same reason.
- Typing cursor is the typed span's end border, so its advance is not a layout shift.
- Pointer-glow dots are 1.5px (1px read as a faint tint).
- On desktop the Builder's photo and stats fade without rising: a 12px rise overflowed the fixed-height section at 1024×768 and, with classic scrollbars, flashed its scrollbar (review MJ1).

## Pending

- Live Lighthouse after deploy (AC-9): desktop 100 in all four; mobile median of 3 ≥ 99 with the hero headline as LCP.

## Live (2026-12-12, after deploy of 5afd8a1)

Lighthouse 13.8.0, system Chrome, https://fierrojota.com/

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | LCP element |
|---|---|---|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 | 0.51 s | 0 | hero headline |
| Mobile 1 | 100 | 100 | 100 | 100 | 1.01 s | 0 | hero headline |
| Mobile 2 | 100 | 100 | 100 | 100 | 0.96 s | 0.001 | hero headline |
| Mobile 3 | 100 | 100 | 100 | 100 | 0.95 s | 0 | hero headline |

- AC-9 met: desktop 100 in all four; mobile median 100 with LCP 0.96 s (1.53 s at the 11-motion baseline); the hero headline stays the LCP element.
- The 0.001 shift in mobile run 2 is the Geist web font swapping on the hero headline, which this feature does not touch; the other three runs show 0.
- Lighthouse 13.8 adds an "Agentic Browsing" category (75: no ARD manifest). It is not part of this feature's criteria; noted for a possible follow-up.
