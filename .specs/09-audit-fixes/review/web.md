# Manual Testing — 09-audit-fixes Web

Browser smoke tests. Run against the local dev server unless a step names another target.

## Setup

```bash
pnpm --filter @me/web dev     # :3001
```

---

## 1. Page margins (AC-1)

1. Open http://localhost:3001/ at 390, 768, 1024 and 1280px wide
2. Expected: no text, card or frame touches the viewport edge — 16px of margin below 768px, 24px from 768px
3. Header brand, section content and footer text start on the same left edge
4. At 1440px and 1920px the content is capped at 1280px and centered; header and footer borders still span the full width
5. At 320px there is no horizontal scroll

## 2. Mobile menu toggle (AC-2)

1. At 390px inspect the menu toggle: its box is at least 44×44
2. The icon still lines up with the right page margin

## 3. Mobile menu behavior (AC-3)

1. At 390px open the menu: the panel spans the full viewport width and starts at the header's bottom edge
2. Tap `02_SISTEMAS`: the menu closes and the section scrolls into view
3. Reopen, press Escape: the menu closes and focus is on the toggle
4. With the menu open, Tab moves through the links and then on to the page (no focus trap)
5. Open the menu, widen past 768px: desktop nav shows, no leftover panel

## 4. Reduced motion (AC-6)

1. Enable "Reduce motion" in the OS (or DevTools → Rendering → emulate `prefers-reduced-motion: reduce`)
2. Click a nav link: the page jumps to the section with no animated scroll
3. Disable it: the scroll animates again

## 5. Presentation (AC-7)

1. Hero and Connect CTAs (`.btn` links) show no underline
2. Project-card chips are as wide as their text, not the card
3. Footer links are at least 24px tall; GITHUB, LINKEDIN and YOUTUBE open a new tab with `rel="noopener noreferrer"`; EMAIL does not

## 6. Missing assets (AC-4) — Vercel preview

On a preview deployment from a short-lived branch:

```bash
curl -I https://<preview>/assets/does-not-exist.js     # expect 404, record Cache-Control
curl -I https://<preview>/assets/<real hashed file>    # expect 200 + immutable
curl -I https://<preview>/any/unknown/path             # expect 200 text/html (SPA fallback)
```

If the 404 carries `immutable`, report it in the QA report; do not add middleware.

## 7. Canonical host (AC-5) — after the owner's switch in Vercel

```bash
curl -I https://fierrojota.com/          # expect 200
curl -I https://www.fierrojota.com/      # expect 308 → https://fierrojota.com/
```

## 8. Docs (AC-8)

1. `PRODUCT.md` and `.specs/README.md` name `fierrojota.com`; no `jotafierro.me` left
2. `PRODUCT.md` web stack line and flagship builds match the repo

## 9. Quality gates and P5 (AC-9)

```bash
pnpm lint && pnpm type-check && pnpm test
pnpm --filter @me/e2e test
```

1. All four sections fit without internal scroll at 1024×768, 1280×720 and 1440×900
2. Lighthouse on the live site after deploy stays at 100/100/100/100

---

## Checklist

| AC | Scenario | Pass |
|----|----------|------|
| AC-1 | Margins at 390 / 768 / 1024 / 1280, shared left edge, no horizontal scroll at 320 | [x] |
| AC-2 | Toggle hit area ≥ 44×44 | [x] |
| AC-3 | Full-width panel; closes on link and Escape; focus back on toggle; no trap | [x] |
| AC-4 | Missing asset → 404 on preview; `Cache-Control` recorded | [x] |
| AC-5 | Apex 200, `www` 308 (after owner's switch) | [ ] |
| AC-6 | No animated scroll under reduced motion | [x] |
| AC-7 | No underline on CTAs, chips sized to text, footer links 24px and new tab | [x] |
| AC-8 | Docs name `fierrojota.com`, real stack and projects | [x] |
| AC-9 | lint, type-check, unit, e2e green; P5 fit; Lighthouse 100×4 | [ ] |
