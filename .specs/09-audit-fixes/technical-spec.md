# Technical Spec — Audit fixes
Date: 2026-12-10

> Web-only (P3). CSS and small wiring fixes plus one routing rule. No new dependencies, no new components. Sections that don't apply are N/A.

## Architecture Overview

```
Request for /assets/<missing>
  ↓ vercel.json rewrite no longer matches /assets/*                          [AC-4]
  ↓ platform 404

Browser loads /
  ↓
tokens.css      --page-margin: 16px; 24px from 768px                         [AC-1]
layout.css      .container-max width = min(100% - 2 margins, container-max)  [AC-1]
index.css       scroll-behavior: smooth only under no-preference             [AC-6]
  ↓
Header → <Nav>
  ├─ toggle 44×44 hit area                                                   [AC-2]
  ├─ panel anchored to the sticky header, full width                         [AC-3]
  ├─ link click → details.open = false                                       [AC-3]
  └─ Escape → details.open = false, focus summary                            [AC-3]
Hero / Connect  .btn without underline                                       [AC-7]
FeaturedSystems chips sized to content                                       [AC-7]
Connect footer  24px link targets; external links in new tab                 [AC-7]
```

## Data Layer

N/A.

## Service Layer

N/A.

## API Layer

N/A.

## Frontend

**Routes:** none new. **Components:** none new. **State:** none.

### 1. `packages/ui/src/tokens.css` [AC-1]
- Add `--page-margin: 16px;` and, under `@media (min-width: 768px)`, `--page-margin: 24px;` (DESIGN.md: mobile 16, tablet and desktop 24).
- `--spacing-margin` stays 24px; the dot grid keeps using it.

### 2. `packages/ui/src/layout.css` [AC-1]

```css
.container-max {
  width: min(100% - 2 * var(--page-margin), var(--container-max));
  margin-inline: auto;
}
```

An explicit width keeps the box definite inside the column-flex sections (Hero, Builder, Connect), where `margin-inline: auto` alone shrinks it to its content.

### 3. `apps/web/src/pages/home.css` [AC-1, AC-3, AC-7]
- `.site-header__inner` and `.connect__footer`: `padding-inline: var(--page-margin)` (was `--spacing-margin`), so header, content and footer share one edge.
- Under `@media (max-width: 767px)`: `.site-header .nav { position: static; }` — the sticky header becomes the panel's containing block, so `inset-inline: 0; top: 100%` spans the viewport and starts at the header's bottom edge (it covers the header's 1px border, as it did before).
- `.project-card__body .chip { align-self: flex-start; }`
- `.connect__footer-links a { display: inline-flex; align-items: center; min-height: 24px; }`

### 4. `packages/ui/src/components/nav.css` [AC-2, AC-3]
Inside the existing `@media (max-width: 767px)` block:
- `.nav__toggle { display: grid; place-items: center; width: 44px; height: 44px; margin-inline-end: -12px; }` — the negative margin keeps the 20px icon on the page margin.
- `.nav__collapsible`: `padding: 16px var(--page-margin)`.

### 5. `packages/ui/src/components/Nav.tsx` [AC-3]
- `detailsRef` on `<details>`.
- `onClick` on `<ul className="nav__links">`: if the target is inside an `<a>`, set `detailsRef.current.open = false`.
- `onKeyDown` on `<details>`: when `event.key === 'Escape'` and the details is open, set `open = false` and focus the `<summary>`.
- No focus trap; markup and class names unchanged.

### 6. `packages/ui/src/components/button.css` [AC-7]
- `.btn { text-decoration: none; }`

### 7. `apps/web/src/index.css` [AC-6]

```css
html { scroll-snap-type: y proximity; }
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
```

`HomePage.tsx` calls `scrollIntoView()` with no `behavior`, so it follows this rule. `scroll-margin-top` on `.section` is untouched.

### 8. `apps/web/src/components/home/Connect.tsx` [AC-7]
- GitHub and LinkedIn footer links: add `target="_blank" rel="noopener noreferrer"`. Email link unchanged.

### 9. Docs [AC-8]
- `PRODUCT.md`: `jotafierro.me` → `fierrojota.com` (2 places); **Web:** line → `React 19 + Vite + React Router + i18next, plain CSS with design tokens`; flagship builds → *now*, *j-flow*, *superclean*, *me*.
- `.specs/README.md` line 3: `jotafierro.me` → `fierrojota.com`.

## Mobile

N/A.

## Infrastructure

**`apps/web/vercel.json` [AC-4]:** rewrite source `/(.*)` → `/((?!assets/).*)`. Existing files are served before rewrites, so real hashed assets are unaffected. Header rules unchanged.

**Owner action [AC-5]:** in the Vercel domain settings, make `fierrojota.com` primary and redirect `www` to it. No repo change: `index.html`, `sitemap.xml`, `robots.txt` and `llms.txt` already name the apex; `manifest.json` holds only relative URLs.

**New env vars:** none. **Docker services:** none. **CI changes:** none.
**Bundle:** neutral (two handlers in `Nav`, CSS only otherwise).

## Cross-cutting Concerns

**Auth / Validation / Logging:** N/A.
**a11y (P4):** 44×44 toggle and 24px footer links (WCAG 2.5.8); Escape returns focus to the toggle; `<summary>` keeps exposing expanded state natively.
**Performance (P1):** no new JS beyond two event handlers; no layout-affecting animation.
**P5:** margins narrow the content by 48px between 1024px and 1328px; section fit is rechecked in QA.

## Design decisions

- **DD-1 — New `--page-margin` token instead of making `--spacing-margin` responsive.** `--spacing-margin` also sizes the dot grid; changing it would alter the background on phones. [AC-1]
- **DD-2 — Margin on `.container-max`, not on `.section`.** Sections own full-bleed backgrounds and Connect's footer is a full-bleed sibling of the container; section padding would inset both. [AC-1]
- **DD-3 — Keep `<details>`, close on Escape with one `onKeyDown`.** Rejected: Popover API (native Escape and focus return), because browsers without it (Safari < 17) would render the menu permanently open over the hero, and it needs a rewrite of the primitive, its tests and the desktop `display: contents` unwrap. This amends landing-page AC-9's "no custom keydown handling" to "no focus trap; one Escape handler on the disclosure". [AC-3]
- **DD-4 — Full-width panel via an app-level `position: static` on `.nav`,** not a bleed variable inside the primitive. The header owns the padding that caused the inset, so the header fixes it. [AC-3]
- **DD-5 — Negative-lookahead rewrite rather than middleware.** One config line; no runtime code. [AC-4]

## Testing Strategy

**Unit (vitest):**
- `packages/ui` `Nav.test.tsx`: clicking a link closes an open disclosure; Escape closes it and focuses the summary; Escape while closed does nothing. [AC-3]
- `apps/web` `HomePage.test.tsx`: GitHub, LinkedIn and YouTube footer links have `target="_blank"` and `rel="noopener noreferrer"`; the email link has no `target`. [AC-7]
- `apps/web` new `src/lib/canonical.test.ts`: every `fierrojota.com` URL in `index.html`, `public/sitemap.xml`, `public/robots.txt` and `public/llms.txt` uses the `https://fierrojota.com` origin. [AC-5]

**NestJS E2E:** N/A. **Flutter integration:** N/A.

**Playwright E2E (`apps/e2e/tests/audit-fixes.spec.ts`):**
- Margins at 390×844 (16px), 1024×768 and 1280×720 (24px): hero `h1`, Builder frame, Featured Systems heading and Connect card stay inside the margins; `scrollWidth <= clientWidth`. [AC-1]
- At 390px: toggle box ≥ 44×44. [AC-2]
- At 390px: open menu → panel `x = 0`, width = viewport; click `02_SISTEMAS` → closed and section in view; reopen, Escape → closed and toggle focused. [AC-3]
- `reducedMotion: 'reduce'` → computed `scroll-behavior` is `auto`; default → `smooth`. [AC-6]
- `.btn` links: `text-decoration-line: none`; project-card chip narrower than its card body; footer links ≥ 24px tall. [AC-7]

**QA manual checks:**
- On a Vercel preview from a short-lived branch: `curl -I` a missing `/assets/x.js` → 404; record its `Cache-Control`; an existing asset keeps `immutable`. [AC-4]
- After the owner's domain switch: `curl -I https://fierrojota.com/` → 200; `https://www.fierrojota.com/` → 308 to apex. [AC-5]
- P5 fit of all four sections at 1024×768, 1280×720, 1440×900 with no internal scroll.
- Lighthouse on the live site after deploy. [AC-9]

## Files to touch

| File | Change | AC |
|---|---|---|
| `packages/ui/src/tokens.css` | + `--page-margin` | AC-1 |
| `packages/ui/src/layout.css` | `.container-max` width | AC-1 |
| `apps/web/src/pages/home.css` | header/footer padding, mobile nav static, chip, footer links | AC-1, AC-3, AC-7 |
| `packages/ui/src/components/nav.css` | toggle 44×44, panel padding | AC-2, AC-3 |
| `packages/ui/src/components/Nav.tsx` | close on link click and Escape | AC-3 |
| `packages/ui/src/components/Nav.test.tsx` | + 3 tests | AC-3 |
| `packages/ui/src/components/button.css` | no underline | AC-7 |
| `apps/web/src/index.css` | smooth scroll gated | AC-6 |
| `apps/web/src/components/home/Connect.tsx` | footer link targets | AC-7 |
| `apps/web/src/pages/HomePage.test.tsx` | footer link assertions | AC-7 |
| `apps/web/src/lib/canonical.test.ts` | new | AC-5 |
| `apps/web/vercel.json` | rewrite source | AC-4 |
| `apps/e2e/tests/audit-fixes.spec.ts` | new | AC-1–3, AC-6, AC-7 |
| `PRODUCT.md`, `.specs/README.md` | domain, stack, projects | AC-8 |
| `.specs/_system/landing-page.md` | at `/j-flow-finish` | — |

## System spec update at finish

Append a `09-audit-fixes` entry; annotate landing-page AC-1 (smooth scroll only without reduced-motion preference; menu closes on link and Escape) and AC-9 (one Escape handler allowed).

## Known gaps / risks

- **AC-4 header on 404:** `vercel.json` cannot vary headers by status. If the platform attaches the `/assets/(.*)` `immutable` header to the 404, the second bullet of AC-4 is not met by config alone; report it at QA instead of adding middleware.
- **P5 fit:** Builder is the tightest section at 1024×768; narrower content may wrap one more line.
- **Featured Systems cards** sit 12px further in than the section heading on desktop (cell padding). Pre-existing; left for `10-identity-polish`.
