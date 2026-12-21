# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- [13-parallax-glass] Parallax and glass: Inicializar, Builder, Sistemas and Conectar get a three-layer colour backdrop that drifts at different speeds on scroll (CSS scroll-driven animation, no JS; still under reduced motion), the Builder photo drifts inside its frame, and the Featured systems bento becomes glass cards (blur, translucency, 16px radius) over a lime and blue gradient mesh. DESIGN.md allows rounding and a soft shadow for those cards only
- [12-motion-alive] Motion alive: Builder, Featured systems and Connect arrive once as a wave when scrolled into view (sections already on screen, or with JS off, are never hidden; printing shows everything); project cards enter in order of size and, with a mouse, lift 4px while their image zooms to 1.04; section headings decode through terminal glyphs over 1100ms while assistive tech reads the final text; the Connect status types itself before the cursor blinks; the background dot grid lights up in lime around the mouse. Reduced motion keeps fades only, with no decode, typing, lift or glow
- Featured systems: `spec-kit-finanzas` card (the repo behind the YouTube series "Del prototipo a una app real", with the video 4 thumbnail), the biggest cell in the desktop treemap; card weights retuned so every card's text fits at 1024×768, 1280×720, 1440×900 and 1920×1080; `llms.txt` lists it
- [11-motion] Motion: `--ease-out` and `--ease-in-out` tokens; one-time hero entrance (headline rises, subcopy and CTAs follow at 100 and 180ms, lime underline draws, all done by 850ms); buttons scale to 0.97 when pressed; project card borders ease in on hover; mobile menu slides in on open and closes instantly; nav indicator slides between links without animating on load; Connect status cursor blinks five times once seen. Reduced-motion variants for all of it; DESIGN.md gains a Motion section
- [10-identity-polish] Social card: 1200×630 `social-card.png` with `og:image` size and alt, and `twitter:card` `summary_large_image`
- [07-brand-alignment] YouTube channel link in the Connect footer

### Changed
- Builder stats state what the site and the channel can show: `SPEC_ANTES_QUE_CÓDIGO` (every change goes through spec, plan, tests and review; the process is public) and `DEL_PROTOTIPO_A_APP_REAL` (the Spec Kit series on YouTube), replacing the generic clean-architecture and innovation claims
- [11-motion] Hero fills the first screen on phones too, so the headline, not the Builder photo, is the mobile LCP element
- [10-identity-polish] Hallmark polish pass: no status chip over the hero, no tag chips on project cards, no labels on the Builder photo or stats; lists use commas instead of middle dots; no dashes or emoji in visible copy, the page title, `og:title`, `llms.txt` or the manifest; label tracking 0.04em on uppercase controls and none on small text; Connect status in lowercase
- [10-identity-polish] DESIGN.md gains a Voice & copy section with the rules above
- [domain-migration] Site moves from `jotafierro.me` to `fierrojota.com` (ADR-0018 in rumbo): canonical, Open Graph, `robots.txt`, `sitemap.xml`, `llms.txt`, header/footer wordmark, contact email (`connect@fierrojota.com`) and GitHub/LinkedIn links to the `fierrojota` handle
- [domain-migration] Featured systems: AURA card replaced by `now` (video 1 thumbnail, links to the video); AURA assets removed
- [07-brand-alignment] Site is Spanish-only: language forced via i18next `lng`, header language toggle hidden (EN locale and the `LanguageToggle` primitive stay in the repo, unused)
- [07-brand-alignment] Hero, Builder and Connect copy aligned with the brand positioning; Builder gains a pillars line; Connect headline is now `HABLEMOS` and its subtitle no longer advertises engineering partnerships
- [07-brand-alignment] `ErrorBoundary` fallback copy read from the i18n layer; `index.html`, `manifest.json` and `llms.txt` rewritten in Spanish

### Removed
- Unused `@me/ui` components (Chip, Input, LanguageToggle) and their CSS are tree-shaken out of the site bundle: the package marks only its barrel and CSS as side effects (built CSS 19.8 → 18.0 kB, gzip 4.52 → 4.27 kB)
- [07-brand-alignment] Unused `lib/quarter.ts` (the availability-quarter text it fed is gone)

### Fixed
- Project cards on phones and tablets reveal one by one as each reaches the viewport (right column 60ms behind), instead of finishing the desktop wave before the lower rows are scrolled to
- `/.well-known/*` answers 404 instead of the site's HTML: Lighthouse's ARD audit read the HTML as a broken agent manifest; the site publishes none, so the audit is now not applicable
- Web fonts no longer shift the page when they swap in: metric-matched fallback faces (Arial and Courier New, or their Linux metric twins) with `size-adjust` and ascent/descent overrides measured against Geist and JetBrains Mono. Removes the load-time shift on the hero headline and the header nav (CLS from load 0 on macOS and Linux)
- [09-audit-fixes] Missing files under `/assets/` no longer carry the one-year `immutable` cache header: `vercel.json` moves to phase-based `routes` and sets it only on files that exist (`handle: hit`)
- [11-motion] Opening a section link (such as `/#connect`) lands on the section at once, with the nav indicator already under it, instead of sliding through every section
- Phones: once the page is scrolled to its end, the menu highlights Connect instead of the section above it (Connect is too short to reach the active band)
- [10-identity-polish] Featured Systems cards line up with the section heading at 1024px and up (were 12px in on both sides)
- [10-identity-polish] Full-height sections use `svh`; `html` and `body` clip sideways overflow
- [09-audit-fixes] Page content keeps 16px side margins on phones and 24px from 768px up, instead of touching the viewport edge between 1024px and 1328px
- [09-audit-fixes] Mobile menu: 44×44 toggle, panel spans the full width, and the menu closes when a link is chosen or Escape is pressed
- [09-audit-fixes] Missing files under `/assets/` return 404 instead of `index.html` with a one-year immutable cache
- [09-audit-fixes] Smooth scrolling is off for visitors who prefer reduced motion
- [09-audit-fixes] Button links lose the text underline, project-card chips size to their text, footer links are 24px targets and GitHub/LinkedIn open in a new tab

## [0.4.0] - 2026-07-29

### Added
- [04-design-polish] `/` landing route: Hero, Builder/About, Featured Systems, Connect sections matching the approved visual design
- [04-design-polish] Full English/Spanish translation of all `/` page copy, with a header `LanguageToggle` primitive (new `packages/ui` component)
- [04-design-polish] Data-driven Featured Systems: real public GitHub repos, card size computed by a recursive treemap proportional to each project's weight (recomputes automatically for any project count), whole-card click-through to each project's link
- [04-design-polish] Data-driven Builder/About content (`data/builder.ts`), including a real outbound link to the author's current employer
- [04-design-polish] Scroll-tracked, animated nav underline indicator; desktop-only full-height/scroll-snapped sections (Hero/Builder/Featured Systems/Connect each fill the viewport like an independent page)
- [04-design-polish] Mobile hamburger nav disclosure (native `<details>`/`<summary>`, zero JS)
- [04-design-polish] Favicon/manifest/SEO meta tags for `/`
- [04-design-polish] CSS dot-grid background pattern
- [04-design-polish] `apps/e2e/tests/home.spec.ts` E2E coverage; `nav-underline.spec.ts` regression test for a scroll-tracking bug found during the build

### Fixed
- [04-design-polish] Nav underline getting stuck on a stale section after a fast nav-link click (root cause: `IntersectionObserver` silently dropping callbacks under main-thread contention — replaced with a scroll/rAF-based mechanism)

### Changed
- [04-design-polish] Removed unused dependencies from `apps/web`: `tailwindcss`, `zod`, `zustand`
- [04-design-polish] `CONSTITUTION.md`: added P5 ("full-height, page-like sections"), promoting this feature's section-navigation pattern to a durable project-wide principle

## [0.3.0] - 2026-07-24

### Added
- [03-design-system] Design tokens (`packages/ui/src/tokens.css`) — colors, typography, spacing, shape as CSS custom properties, 1:1 with `DESIGN.md`
- [03-design-system] Primitives: Button, Chip, Card, Input, Nav — full Storybook + Vitest + a11y coverage
- [03-design-system] CSS-only Typography and Layout/Grid utilities
- [03-design-system] i18n foundation (`i18next`) in `apps/web` — English primary, Spanish second, browser-language auto-detection
- [03-design-system] `@storybook/addon-vitest` (every story runs as a real Chromium test), `@storybook/addon-docs` (autodocs), `@storybook/addon-a11y` (axe checks per story)

### Changed
- [03-design-system] Vitest bumped `^2.1.0` → `^3.0.0` repo-wide (`apps/web`, `packages/ui`) to support `@storybook/addon-vitest`
- [03-design-system] `apps/web/src/index.css` repointed at canonical design tokens, duplicate hardcoded hex values removed

## [0.2.0] - 2026-07-24

### Added
- [02-observability] Sentry (`@sentry/react`) error tracking, performance tracing, and session replay for `apps/web`, reporting to a GlitchTip cloud project
- [02-observability] Dependency-free `ErrorBoundary` with fallback UI, code-split Sentry loading (deferred via idle callback) to avoid regressing the initial bundle
- [02-observability] `docs/OBSERVABILITY.md` setup guide, `apps/web/.env.example` with `VITE_SENTRY_*` vars

## [0.1.0] - 2026-07-22

### Added
- [01-infra-base] Scaffolded monorepo with apps/{web, e2e} and packages/{ui, domain, config}
- [01-infra-base] GitHub Actions CI pipeline
- [01-infra-base] Storybook catalog with Welcome component (DESIGN.md tokens)
- [01-infra-base] Root README.md with local development instructions
- [01-infra-base] Default theme detection from DESIGN.md
- [01-infra-base] Centered welcome screens for web and storybook (DESIGN.md tokens)
- [01-infra-base] Smoke tests (vitest) for web
- [01-infra-base] Playwright browser auto-install on scaffold
- [01-infra-base] CLAUDE.md with stack overview, commands, and conventions for Claude Code sessions
- [01-infra-base] docs/STORYBOOK.md and docs/PLAYWRIGHT.md
