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

## Live after deploy (2026-12-12, a9a3d48)

| Run | Mobile performance | LCP | CLS | LCP element |
|---|---|---|---|---|
| 1 | 99 | 1819ms | 0.000 | `h1.hero__headline` |
| 2 | 100 | 1528ms | 0.000 | `h1.hero__headline` |
| 3 | 100 | 1428ms | 0.000 | `h1.hero__headline` |

- AC-3: met. The headline is the mobile LCP element in all three runs.
- AC-10: met. Mobile median 100 (≥ 99), LCP median 1528ms. Desktop 100 in all four categories, LCP 380ms.

## Cross-browser (2026-12-12, 0ba570d)

The review left `:active` on iPhone Safari and the Connect observer in Firefox unverified (Chromium only).

| Browser | e2e (47 tests) | Notes |
|---|---|---|
| Firefox (Playwright 153) | 47 / 47 | Includes the Connect cursor and the hero entrance |
| Safari desktop (WebKit 26.5) | 45 / 47 | The 2 failures are nav clicks; see below |
| iPhone 15 profile (WebKit) | 44 / 47 | The 3 failures are desktop-only tests; see below |

- WebKit nav failures: Playwright treats content inside a closed `<details>` as hidden, so it will not click or find by role the desktop nav links. In WebKit the links render, a real mouse click on 03_CONECTAR lands Connect under the header, and Option+Tab walks all five links in order. Not a site bug.
- iPhone failures: two tests click desktop nav links that live in the closed mobile menu, and one expects the card border transition, which is gated to `(hover: hover) and (pointer: fine)` on purpose.
- Owner check on a real Mac (Safari + VoiceOver): the rotor lists the four nav links, and they render correctly.
- Not covered: touch feel on a physical iPhone. The emulated profile shows the press scale works.
