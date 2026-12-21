# System spec — landing-page

> Source of truth for the current behavior of this domain.
> Auto-updated by `/j-flow-finish`. Do not edit manually outside of a finish run.
> Last updated: 2026-12-20 by feature `13-parallax-glass`

## Behaviors

### 04-design-polish — Design polish (landing route `/`) (2026-07-29)

### AC-1 — Header/Nav

**Given** a visitor loads `/`
**When** the page renders
**Then:**
- Header shows logo mark (see AC-10) + "fierrojota.com" wordmark
- Clicking the brand (logo + wordmark) scrolls to the Hero section (`#init`), same destination as `00_INIT`
- Nav links render: `00_INIT` (scrolls to the Hero section), `01_ABOUT`, `02_SYSTEMS`, `03_CONNECT`
- Active/current nav link renders in lime (`primary-container`)
- An underline indicator renders under whichever nav link corresponds to the section currently in view (Hero for `00_INIT`, Builder for `01_ABOUT`, Featured Systems for `02_SYSTEMS`, Connect for `03_CONNECT`) — tracks scroll position as the visitor scrolls freely, not only on nav-link click
- The underline animates (slides/resizes) smoothly when moving from one active section to another, rather than jumping instantly
- All header links/buttons are keyboard-navigable with visible focus
- Header stays fixed to the top of the viewport while the page scrolls
- `00_INIT` scrolls to the Hero section, `01_ABOUT` scrolls to the Builder section, `02_SYSTEMS` scrolls to the Featured Systems section, `03_CONNECT` scrolls to the Connect section
- Nav-link scrolling animates smoothly (only without a reduced-motion preference — 09-audit-fixes AC-6; every other motion has a reduced-motion variant too — 11-motion AC-9), and the scrolled-to section's content is never obscured under the fixed header
- The header's content spans the full viewport width (not clamped to the page's `container-max` width) with page-margin side padding, matching the mockup's edge-to-edge header
- Nav links render horizontally centered on that full header width (between the brand mark and the right edge; the language toggle was removed in 07-brand-alignment), independent of viewport size
- Below the tablet breakpoint, the nav links collapse behind a hamburger/menu toggle — same nav content (`01_ABOUT`/`02_SYSTEMS`/`03_CONNECT`, language toggle), just collapsed; toggle is keyboard-operable, no custom JS focus-trap (native disclosure pattern). Amended by 09-audit-fixes AC-2/AC-3: the toggle hit area is 44×44, the open panel spans the full viewport width, selecting a link closes the menu, and Escape closes it and returns focus to the toggle while focus is inside the menu (Escape pressed after focus has left the menu, e.g. after tapping empty panel space, does nothing)
- In the collapsed mobile menu, the active-section link still shows the lime color + underline state (no slide animation there)

### AC-2 — Hero

**Given** a visitor loads `/`
**When** the hero section renders
**Then:**
- ~~Status chip renders (Spanish copy since 07-brand-alignment): `[ STATUS: HIGH_PERFORMANCE_LOGIC ]` → `[ ESTADO: LOGICA_DE_ALTO_RENDIMIENTO ]`~~ _(removed by 10-identity-polish AC-1: the hero opens on the headline)_
- Headline renders with the "HIGH PERFORMANCE." phrase in lime with underline, rest in default text color
- Subcopy paragraph renders below headline
- Primary CTA (`INITIALIZE_VIEW_SYSTEMS`) and secondary CTA (`WHO_IS_THE_BUILDER?`) render per Button primitive variants

### AC-3 — About/Builder

**Given** a visitor scrolls to the "THE_BUILDER" section
**When** the section renders
**Then:**
- Builder photo renders as the section image, `object-fit: cover` filling a designated image container
- Role/specialization/philosophy bullet list renders (`CURRENT_ROLE`, `SPECIALIZATION`, `PHILOSOPHY`)
- The `CURRENT_ROLE` fact's company name renders as "Fz Sports" and is a link to `https://www.fzsports.com/` (opens in a new tab, `rel="noopener noreferrer"`)
- Role/specialization/philosophy/quote/stat content is sourced from a local, typed data module (mirrors AC-4's data-driven pattern)
- Pull-quote renders below the list
- Two stat cards render (`01_PRACTICE` / `CLEAN_ARCH`, `02_VELOCITY` / `INNOVATION`) using the Card primitive _(10-identity-polish AC-2: no label chip; title and body only; no label over the photo either)_
- The whole section content (image + text column together) renders inside one bordered frame
- On desktop (≥1024px), the image column and text column match each other's height; the text column's content is vertically centered within that shared height

### AC-4 — Featured Systems

**Given** a visitor scrolls to "FEATURED_SYSTEMS"
**When** the section renders
**Then:**
- Section heading + subcopy render, plus `OPEN_GITHUB [ALL]` link
- Projects render from a data source (array of project objects: `id`, `title`, `description`, `imageAlt`, `weight`, `url`, optional `image`) — not hardcoded per-card JSX
- Project list reflects the author's real public repositories at `github.com/fierrojota`
- Each project's card area is exactly proportional to its `weight` relative to the sum of all weights currently in the list — recomputes automatically for any number of projects: equal weight → equal area, a dominant weight → proportionally larger area, always tiling the section's full space with no gaps
- Each card shows a title and description text _(10-identity-polish AC-2: the tag chip is gone; the description names the type)_
- Each project has a `url` field — clicking anywhere on the card navigates to that `url`, opening in a new tab

### AC-5 — Connect

**Given** a visitor scrolls to the `03_CONNECT` section
**When** the section renders
**Then:**
- The section renders as a bordered/framed box (not full-bleed lime background) — dark background, thin border, centered content
- Headline renders, centered (`HABLEMOS` since 07-brand-alignment; was `BUILD_REMARKABLE_SYSTEMS_NOW`)
- A subtitle renders between the headline and the email CTA
- Email CTA button (`CONNECT@FIERROJOTA.COM`) renders, centered
- Status microcopy (`AWAITING_INCOMING_CONNECTION...`) renders
- Footer content (brand + year, `GITHUB`/`LINKEDIN`/`YOUTUBE`/`EMAIL` links; YOUTUBE added in 07-brand-alignment) renders within this same section, below the bordered CTA card — spans the FULL viewport width (edge-to-edge, matching the header's full-bleed treatment) and is NOT fixed/sticky

### AC-8 — Responsive fidelity

**Given** a visitor loads `/` on desktop, tablet, or mobile
**When** the viewport width changes
**Then:**
- Layout adapts using the Layout/Grid primitive breakpoints (12-col/24px desktop, 8-col/16px tablet, 4-col/16px mobile)
- No section breaks or overlaps at any breakpoint

### AC-9 — Accessibility baseline

**Given** any visitor, including keyboard/screen-reader users
**When** they navigate `/`
**Then:**
- Semantic landmarks are used (`header`, `nav`, `main`, `footer`)
- Every interactive element exposes a visible `:focus-visible` state
- No custom JS focus-trap/keydown handling is introduced, except the one Escape handler on the mobile nav disclosure (09-audit-fixes DD-3)
- Storybook `@storybook/addon-a11y` axe checks pass for any new component stories

### AC-10 — Icon/Favicon

**Given** the site is loaded in a browser or installed as a PWA
**When** the page `<head>` and manifest are read
**Then:**
- Header logo mark uses the branded icon
- `favicon.ico` and `apple-touch-icon.png` are wired via `<link>` tags
- `icon-192.png`, `icon-512.png`, and their maskable variants are wired into the web app manifest

### AC-11 — Language selector _(superseded by 07-brand-alignment AC-1/AC-2: the selector is hidden and the site is Spanish-only)_

**Given** a visitor loads `/`
**When** the header renders
**Then:**
- A language selector renders in the header, styled as a bordered toggle (globe icon + `EN` / `ES` labels, active language highlighted in lime)
- The selector is a reusable `packages/ui` primitive (`LanguageToggle`) with a Storybook story
- On first visit, the selector pre-selects the browser-detected language
- Selecting a language switches all page copy live via the existing i18next pipeline
- The selection persists across visits (localStorage)

### AC-12 — Visual rhythm & background pattern

**Given** a visitor loads `/`
**When** any section renders
**Then:**
- Consistent vertical spacing separates every section
- A dot-grid background pattern renders behind the page content, generated as a reusable CSS/SVG asset

### AC-13 — Full-height section navigation

**Given** a visitor loads `/`
**When** they use the header nav or scroll manually
**Then:**
- On desktop (≥1024px), the Hero, Builder, Featured Systems, and Connect sections each render at EXACTLY the viewport height (100vh, minus the fixed header height)
- Each section's content fits entirely within that fixed height with no internal scrolling (per-section internal scroll is an acceptable last-resort fallback only)
- On desktop, scrolling snaps to these 4 sections' boundaries (CSS scroll-snap)
- Below desktop (tablet/mobile), these 4 sections use their natural content height instead — no forced 100vh, no scroll-snap; the Hero alone is at least the viewport height minus the header, so its headline is the first screen's largest element (11-motion AC-3)
- Connect is the last section on the page — no separate, shorter section after it

### 07-brand-alignment — Brand alignment: Spanish-only site, positioning copy, YouTube link (2026-10-09)

### AC-1 — Spanish is the only language

**Given** any visitor, whatever their browser language or a previously stored language
**When** `/` loads
**Then:**
- All copy renders in Spanish
- `<html lang>` is `es`
- A stored `en` value in localStorage does not switch the page to English
- The English locale files and the bilingual i18n infrastructure remain in the repo, unused by the UI

### AC-2 — Language toggle hidden

**Given** a visitor on any viewport
**When** the header renders (desktop bar or collapsed mobile menu)
**Then:**
- No language selector is rendered or focusable
- The `LanguageToggle` primitive and its Storybook story remain in `packages/ui`
- Nav links keep their layout (centered, active underline) without the toggle's slot looking empty

### AC-3 — Hero states the positioning

**Given** a visitor loads `/`
**When** the Hero renders
**Then:**
- Headline and subcopy express: "El ingeniero que le pone proceso a todo — al código y a la vida" _(10-identity-polish AC-1: a colon replaces the dash)_, keeping the existing prefix/highlight/suffix headline structure (highlight in lime with underline)
- ~~The STATUS chip and~~ Both CTAs keep their current terminal-style wording and behavior _(status chip removed by 10-identity-polish)_
- No claim of availability for hire or services

### AC-4 — Builder bio reflects the published bio

**Given** a visitor scrolls to the Builder section
**When** the section renders
**Then:**
- The bio conveys: senior backend, husband, two daughters, basketball, all built between 5:30 and 9:30 AM
- The 3 pillars (Ingeniería y carrera · Vida en construcción · Biblioteca) are visible as copy inside the Builder section
- No daughters' names, ages or photos; no absolute money figures; no academic-degree claim

### AC-5 — Connect carries no service offer

**Given** a visitor scrolls to Connect
**When** the section renders
**Then:**
- The headline reads `HABLEMOS` (replacing the pitch-style `CONSTRUYE_SISTEMAS_NOTABLES_AHORA`)
- The subtitle no longer says the author accepts engineering partnerships/collaborations, and no quarter/availability text remains
- The email CTA (mailto) stays as a plain contact point
- The `nextQuarter()` usage is removed from the component if no longer needed

### AC-6 — YouTube channel link

**Given** a visitor on `/`
**When** the Connect footer renders
**Then:**
- A link to https://www.youtube.com/@fierrojota renders in the footer, opens in a new tab with `rel="noopener noreferrer"`, with an accessible name that includes its visible text (label-in-name)
- Footer lists GITHUB / LINKEDIN / YOUTUBE / EMAIL
- No separate button is added next to the email CTA

### AC-7 — Metadata and machine-readable files match

**Given** a crawler or LLM reads the site
**When** it fetches `index.html`, `llms.txt`
**Then:**
- `<html lang="es">`, title/description and `llms.txt` use the new positioning in Spanish and list the YouTube channel
- Nothing mentions services, newsletter or support links

### AC-8 — Quality gates unchanged

**Given** the change is built
**When** lint, type-check, unit tests, Playwright e2e and a11y checks run
**Then:**
- All pass; tests that assumed EN/ES switching are updated or removed accordingly; no new hardcoded strings outside i18n

### 09-audit-fixes — Audit fixes: page margins, mobile menu, missing-asset 404, canonical host, reduced-motion scroll (2026-12-11)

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
- ~~Chips in project cards size to their content, as in the Builder section~~ _(superseded by 10-identity-polish AC-2: no chips on the landing)_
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

### 10-identity-polish — Identity polish: no eyebrows or tags, plain punctuation, label tracking, card alignment, social card (2026-12-12)

### AC-1 Hero opens on the headline

**Given** the home page at any width
**Then:**
- No status chip above the headline
- Headline reads "EL INGENIERO QUE LE PONE PROCESO A TODO: AL CÓDIGO Y A LA VIDA." (colon replaces the em dash)
- The lime phrase "PROCESO A TODO" stays, once, in the hero only (declared signature, gate 38iii waived)

### AC-2 No eyebrows or category tags

**Then:**
- Project cards show no tag above the title ([ SKILL ], [ FRAMEWORK ], [ HERRAMIENTAS_CLI ], [ WEB ]); each description already names the type
- Builder photo shows no "[ IMAGEN_FUENTE_01 ]" label
- Builder stat cards show no "01_PRÁCTICA" / "02_VELOCIDAD" label; title and body stay

### AC-3 Plain punctuation, no emoji

**Then:**
- No visible copy joins items with middle dots; lists use commas (STACK, OFFLINE, PILARES lines; j-flow and me descriptions)
- No em or en dash in visible copy (hero, Featured Systems subcopy, j-flow and me descriptions)
- No emoji (OFFLINE line ends "Entreno básquetbol")
- Every changed line is listed before/after in the review guide

### AC-4 Labels

**Then:**
- Controls (nav links, buttons, footer links, "ABRIR_GITHUB [TODOS]") may stay uppercase, letter-spacing 0.04em or less
- Non-control text at 15px or under is sentence case and untracked: the Connect status reads "esperando conexión entrante..."

### AC-5 Featured Systems alignment

**Given** a viewport 1024px or wider
**Then** the first card's left edge lines up with the section heading's left edge (today 12px in)

### AC-6 Layout hygiene (no visible change)

**Then:**
- Full-height sections use `svh`, not `vh`
- `html` and `body` clip horizontal overflow; still no horizontal scroll 320 to 1920px
- Padding, margin and gap values equal to an existing spacing token use the token; off-scale values stay and are listed
- Screenshots at 1440×900 before and after differ only where AC-1 to AC-5 say

### AC-7 Social card

**Given** a link to https://fierrojota.com/ shared on LinkedIn, X, WhatsApp or Slack
**Then:**
- It shows a 1200×630 card: navy ground, wordmark, the headline, lime accent, no photo
- `og:image` is an absolute apex URL with width, height and alt; `twitter:card` is `summary_large_image`
- The image is under 300 KB and its text is legible at 600px wide

### AC-8 DESIGN.md records the polish

**Then** DESIGN.md states: no eyebrows or tags over cards; no middle-dot joins, dashes or emoji in copy;
label tracking 0.04em or less on uppercase controls, non-control labels sentence case;
the lime hero phrase as the only highlighted phrase; mono as the voice of controls; the nav shape as chosen

### AC-9 Quality does not regress

**Then:**
- Lint, type-check, unit, e2e and Storybook build pass; e2e covers AC-1 to AC-5
- Sections still fit without internal scroll at 1024×768, 1280×720, 1440×900 (P5)
- Lighthouse on the live site: desktop 100 in all four; mobile median of 3 runs with the same browser
  is 99 or more, LCP no worse than the median measured the same way before deploy

### 11-motion — Motion: easing tokens, one-time hero entrance, press and hover feedback, menu entry, nav indicator, terminal cursor (2026-12-12)

### AC-1 Motion tokens

**Then:**
- `tokens.css` defines `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`; every transition and animation below uses one of them
- DESIGN.md gains a Motion section: the tokens, the table of what moves and why, and what never moves

### AC-2 Hero entrance, once

**Given** a visitor loads `/`
**Then:**
- The headline rises 12px into place over ~500ms with `--ease-out`; its opacity never changes (no blank headline, no LCP delay)
- The subcopy follows 80ms later and the CTAs 140ms later, each fading in while rising 8px
- After the headline settles, the lime underline of "PROCESO A TODO" draws left to right (~400ms), across line breaks
- The whole entrance ends under 1s, plays only on page load (not when scrolling back), and never blocks a click
- With JavaScript off or a failed script, everything is visible (Hallmark gate 62)

### AC-3 Hero fills the first screen on phones

**Given** a viewport under 1024px wide
**Then:**
- The hero is at least the screen height under the header (`svh`), content centered as on desktop
- The Builder photo starts below the first screen at 390×844 and 412×823
- Mobile Lighthouse LCP element is the headline

### AC-4 Press feedback

**Then** buttons (`.btn`, including the email CTA) scale to 0.97 while pressed, in 160ms with `--ease-out`, and spring back when released

### AC-5 Project card hover

**Given** a device with a fine pointer that can hover
**Then** the lime border of a Featured Systems card eases in over 150ms; the keyboard focus ring stays instant (Hallmark gate 15)

### AC-6 Mobile menu entry

**Given** a viewport under 768px
**Then:**
- Opening the menu fades the panel in while it moves down 8px, 200ms `--ease-out`
- Closing it (toggle, link, Escape) is instant
- Browsers without `@starting-style` open it instantly, as today

### AC-7 Nav indicator

**Then:**
- The underline slides between links in 250ms with `--ease-in-out`
- On page load it appears under the active link without animating

### AC-8 Terminal cursor

**Then:**
- A block cursor follows "esperando conexión entrante...", blinks 5 times with a hard on/off step, then stays solid
- It is decorative: hidden from screen readers

### AC-9 Reduced motion

**Given** the visitor prefers reduced motion
**Then** nothing moves across the screen: no rise, no scale, no slide; fades may stay, the underline appears already drawn, the cursor stays solid

### AC-10 Quality does not regress

**Then:**
- Lint, type-check, unit, e2e and Storybook build pass; e2e covers AC-2 to AC-9
- Only `transform`, `opacity`, the underline's `background-size` and the card's `border-color` animate (border-color added at review, 2026-12-12); no `transition: all` (Hallmark 10a, 12, 15, 27, 62)
- CLS stays at or under its current value; sections still fit at 1024×768, 1280×720, 1440×900 (P5)
- Live Lighthouse: desktop 100 in all four; mobile performance median of 3 (system Chrome) 99 or more

**Resolved gap (2026-12-12):** loading a section link such as `/#connect` used to slide the nav indicator through each section on the way. The first hash jump is now instant and runs before the header computes its active section, so the indicator is first placed under the landed section; nav clicks keep the smooth scroll. Once the page is scrolled to its end (8px of slack), the last section is the active one, so Connect is highlighted on phones where it is too short to reach the active band.

### 12-motion-alive — Motion alive: sections arrive on scroll, card wave and hover, terminal headings and status, pointer-lit dot grid (2026-12-12)

#### AC-1 Sections arrive once
**Given** The Builder, Featured Systems or Connect section enters the viewport for the first time
**Then** its heading fades in over 600ms (amended at build: it fades in place while it decodes
instead of rising 16px, see qa-report); the subcopy follows at +100ms and the content at +200ms
(fade + 12px rise, 500ms); everything but the heading's decode (1100ms, AC-4) settles within 900ms
**And** it never animates again during that page load
**And** a section already on screen at load appears without animation
**And** with JavaScript off or failed, every section is visible

#### AC-2 Project cards enter as a wave
**Given** the Featured Systems section arrives
**Then** the five cards fade and rise 16px in order of size (spec-kit first, ME last), with
gaps that shrink (about 0, 90, 160, 220, 270ms); all cards are settled within 900ms of the
section starting
**And** every card is clickable as soon as it is visible

#### AC-3 Cards respond to the pointer
**Given** a hover-capable fine pointer is over a project card
**Then** the card lifts 4px over 200ms, its image scales to 1.04 inside its frame over 400ms,
and the lime border eases in as today
**And** leaving reverses it without a jump, even mid-animation
**And** touch devices get none of this; keyboard focus keeps the instant focus ring

#### AC-4 Headings decode
**Given** the Builder, Featured Systems or Connect heading arrives (AC-1)
**Then** its characters cycle through terminal glyphs and resolve left to right within 1100ms (amended 2026-12-12 after owner review: 600ms read too fast)
**And** the heading's box does not change size while decoding (no layout shift)
**And** assistive technology reads the final heading text only, once
**And** the hero headline is not affected

#### AC-5 The status line types itself
**Given** the Connect status line is fully on screen for the first time
**Then** "esperando conexión entrante..." types character by character within 1.2s, and the
block cursor then blinks 5 times and stays solid (as in 11-motion)
**And** the line reserves its full width from the start; assistive technology reads the whole text

#### AC-6 The dot grid follows the pointer
**Given** a hover-capable fine pointer moves anywhere on the page
**Then** the background dots within about 160px of the pointer light up in lime, fading with
distance, and the glow trails the pointer smoothly
**And** the glow fades out when the pointer leaves the window
**And** touch devices show the grid as today

#### AC-7 Reduced motion
**Given** the visitor prefers reduced motion
**Then** sections and cards appear without rising (a fade is allowed), headings show their text
at once, the status line appears whole, cards do not lift or zoom, and there is no pointer glow

#### AC-8 Documented
**Then** DESIGN.md Motion lists each new movement with its purpose and timing, and the
"Never moves" list drops sections on scroll, project images and the ambient exception for the
pointer glow, with the reason (owner decision, 2026-12-12)

#### AC-9 Quality does not regress
**Then:**
- Lint, type-check, unit, e2e and Storybook build pass; e2e covers AC-1 to AC-7
- CLS stays 0; sections still fit at 1024×768, 1280×720, 1440×900 (P5)
- Pointer glow and card hover hold 60fps on desktop Chrome (no long frames over 50ms while moving)
- Live Lighthouse: desktop 100 in all four; mobile performance median of 3 is 99 or more;
  hero headline stays the LCP element
- JS added stays under 2 kB gzip

**Amended 2026-12-13:** below 1024px, where the cards stack in two columns several screens long, each card reveals on its own as it reaches the viewport (the right column 60ms behind its row) instead of riding the section's wave; AC-2's size-ordered wave applies at desktop sizes. `/.well-known/*` answers 404 instead of the SPA shell, so agent-discovery probes (Lighthouse's ARD audit) see that the site publishes no agent resources.

**Overrides 11-motion's rejections (owner decision, 2026-12-12):** reveal-on-scroll for sections and zoom on project images now move; the pointer glow is the one ambient exception. Sections already on screen at load, or with JS off, are never hidden.

<!-- next feature entries are appended above this line -->

### 13-parallax-glass: Parallax backdrops and glass bento (2026-12-20)

- Inicializar, Builder, Sistemas and Conectar each carry a decorative backdrop of three colour layers (`aria-hidden`, behind the content, ignoring the pointer) that drift at different speeds as the section crosses the viewport; the Builder photo drifts inside its frame. CSS scroll-driven animation only; reduced motion or no support leaves everything still.
- Sistemas keeps its treemap bento; its five cards are glass (translucent fill, 16px blur, 16px radius, soft shadow, photo radius 10px) over a stronger lime / blue-grey / light-blue mesh. Hover lift is unchanged. Description text keeps 4.5:1.
- Everything else on the site stays sharp-cornered and flat.
- Sections still fit one viewport (P5), CLS 0, no horizontal scroll at 320px.
