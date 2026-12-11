# Functional Spec — Audit fixes
Date: 2026-12-10

## Purpose

Fix the defects found in the 2026-12-10 audit of fierrojota.com that automated scoring does not catch: content flush against the viewport edge, a mobile menu that is hard to hit and does not close, missing assets served as cached HTML, a canonical URL that redirects, and smooth scrolling that ignores reduced motion. Bugs only — no identity, copy or motion work.

## Feature users

Public visitors on phone, tablet and laptop; keyboard and reduced-motion users; crawlers and link-preview bots.

## Trigger

A visitor or crawler loads `/` or requests a file under `/assets/`.

## Acceptance criteria

### AC-1 — Page side margins

**Given** a visitor on any viewport from 320px to 1920px wide
**When** any section of `/` renders
**Then:**
- Section content keeps at least 16px from each viewport edge below the desktop breakpoint and at least 24px from 1024px up
- Above `container-max` plus margins, content stays centered and capped at 1280px
- No horizontal scrollbar appears at any width
- Header and footer keep their full-bleed treatment

### AC-2 — Mobile menu toggle is easy to hit

**Given** a visitor below the tablet breakpoint
**When** the header renders
**Then:**
- The menu toggle's hit area is at least 44×44 CSS px
- Its accessible name and keyboard operation are unchanged

### AC-3 — Mobile menu closes and covers the page

**Given** the mobile menu is open
**When** the visitor selects a nav link, or presses Escape
**Then:**
- Selecting a link closes the menu and scrolls to that section
- Escape closes the menu and returns focus to the toggle
- While open, the panel spans the full viewport width with no page content visible beside it
- No focus trap is introduced

### AC-4 — Missing assets return 404

**Given** a request for a path under `/assets/` that does not exist
**When** the server responds
**Then:**
- The status is 404, not `index.html` with 200
- The response carries no `immutable` long-lived cache header
- Existing hashed assets keep their one-year immutable caching
- `/` and non-asset paths behave as today

### AC-5 — Canonical host answers directly

**Given** a crawler reads `index.html`, `sitemap.xml`, `robots.txt`, `llms.txt` and the manifest
**When** it follows the canonical URL
**Then:**
- All of them name the same origin: the apex `https://fierrojota.com`
- That origin answers 200 without a redirect; `www.fierrojota.com` redirects permanently to it
- The host switch is made by the owner in the Vercel domain settings; the repo only has to stay consistent with it

### AC-6 — Smooth scroll respects reduced motion

**Given** a visitor with `prefers-reduced-motion: reduce`
**When** they activate a nav link
**Then:**
- The page jumps to the section without an animated scroll
- Visitors without that preference keep the current smooth scroll
- The scrolled-to section is still not hidden under the fixed header

### AC-7 — Link and chip presentation is consistent

**Given** a visitor on `/`
**When** buttons, chips and footer links render
**Then:**
- Buttons rendered as links show no text underline in any state
- Chips in project cards size to their content, as in the Builder section
- Footer links have a hit area at least 24px tall
- GitHub, LinkedIn and YouTube footer links all open in a new tab with `rel="noopener noreferrer"`; the email link does not

### AC-8 — Docs name the real site

**Given** a reader opens `PRODUCT.md` or `.specs/README.md`
**When** they read the domain, stack and project list
**Then:**
- The domain is `fierrojota.com`
- Stack and projects match what the repo actually uses and ships

### AC-9 — Quality gates hold

**Given** the change is built
**When** lint, type-check, unit tests, Playwright e2e and a11y checks run
**Then:**
- All pass
- e2e covers AC-1 (at 390, 1024 and 1280px), AC-2 and AC-3
- Lighthouse scores on the live site do not drop below today's 100/100/100/100

## Scope

**In scope:** layout margins, mobile menu hit area and close behavior, asset 404 routing, canonical host consistency, reduced-motion scroll, button/chip/footer-link consistency, docs drift.

**Out of scope:** social card image and any identity or copy change (`10-identity-polish`); all animation (`11-motion`); card images cropped at 1280×720; prerendering and bundle trimming; soft-404 on unknown page paths.

## Dependencies

04-design-polish, 07-brand-alignment. CONSTITUTION P1, P4, P5.

## Edge cases

- 320px-wide viewport; widths between 1280px and 1328px where the cap and margins meet
- Menu open while the viewport crosses the breakpoint
- Escape pressed with focus inside the menu
- A client holding an old page requests a chunk removed by a newer deploy: it gets 404, not HTML

## Risks

- The routing change ships to production on push to `main`. Mitigation: verify AC-4 on a Vercel preview from a short-lived branch before merging.
- AC-3 touches system ACs that forbid custom keydown handling (landing-page AC-1, AC-9). Mitigation: prefer a native mechanism for Escape; this spec intentionally extends those ACs.
- AC-6 narrows landing-page AC-1 ("nav-link scrolling animates smoothly") to visitors without a reduced-motion preference.
