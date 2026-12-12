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

## After deploy (2026-12-12)

- AC-7: live `social-card.png` 200 `image/png`, 51 KB (apex 308 → www, then 200); owner confirmed the LinkedIn preview shows the card and the new title
- AC-9 desktop: 100/100/100/100, LCP 0.42s
- AC-9 mobile: **deviation.** Performance 98, 98, 98 (performance-only, system Chrome 158), LCP median 2.24s vs 1.58s baseline; accessibility, best practices and SEO 100. Observed LCP on the real network 0.57–0.61s.
  - Cause: without the chip the mobile hero is ~50px shorter, so the Builder photo now shows in the first phone screen and, being larger than the headline, became the LCP element. React renders it after the JS loads, so the browser discovers it late; it was also `loading="lazy"`.
  - Mitigation: `loading="lazy"` removed from the Builder photo (Hallmark gate 28a), worth ~100ms simulated in a local build.
  - Accepted by the owner as a known deviation. Real fixes are out of this feature's scope: a full-screen mobile hero (layout, candidate for `11-motion`) or prerendering the HTML (own feature).

## Follow-up (2026-12-12)

- After the eager Builder photo: live mobile 98/98/98, LCP 2191/2155/2276ms (median 2191ms); the photo was still the LCP element.
- Resolved by 11-motion AC-3 (hero fills the first phone screen): live mobile 99/100/100, LCP median 1528ms, LCP element the headline. That is back under the 1579ms baseline taken before this feature.
