# QA Report — 13-parallax-glass
Date: 2026-12-20
Gate: green

## Automated

| Check | Result |
|---|---|
| Lint (3 packages) | 0 warnings, 0 errors |
| Type-check | 3/3 |
| Unit web | 63/63 (3 new) |
| Unit ui | 43/43 |
| e2e | 100/100 (26 in `parallax-glass.spec.ts`) |
| Production build | OK, CSS 24.6 kB (5.6 kB gzip) |

## What the e2e proves, by AC

| AC | Evidence |
|---|---|
| AC-1 | 4 sections × 3 layers, `aria-hidden`, `pointer-events: none`, `z-index: -1`; a card is the topmost link at its centre |
| AC-2 | per section, a layer's computed translateY changes by more than 20px between two scroll positions and layers 1 and 2 move in opposite directions; Builder photo scale 1.14 and offset within its slack; reduced motion: `animation-name: none`; timeline is `--section` (no JS) |
| AC-3 | 5 cards: `backdrop-filter: blur(16px)`, alpha below 1, radius 16px, photo 10px; buttons, stat cards and Connect card stay 0px; bento boxes do not overlap and the biggest is on the left; hover lifts −4px |
| AC-4 | screenshot with glyphs hidden, brightest pixel behind each description against `#c3c9b2`: every ratio at least 4.5 |
| AC-5 | no section scrollbar over a 20-step scroll at 4 desktop sizes; no horizontal scroll at 320, 390, 768; CLS 0 through all sections; no clipped card text at 390px |

## Deviations
- `font-fallback.spec.ts` (09/10) awaited `a.finished` of every animation; scroll-driven animations never finish, so it timed out. It now filters to `DocumentTimeline`.

## Manual (owner, 2026-12-20)

Look approved as built: mesh intensity and glass radius unchanged.

## Live (2026-12-21, after deploy of adbdb4f)

Lighthouse mobile, clean Chrome (no extensions), 3 runs: performance 100, 100, 100; FCP and LCP 0.9s; TBT 40, 0, 0 ms; CLS 0. A report taken with browser extensions active scored 73 (TBT 1,620 ms), but its two ~900 ms long tasks came from a `chrome-extension://` script; the site's own were 152 ms and 60 ms.

## Not covered

- `backdrop-filter` cost on a real phone is unmeasured.
- Firefox has no scroll-driven animations by default: static layers there, by design.
