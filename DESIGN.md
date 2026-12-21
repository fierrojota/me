# me Design System — Kinetic Logic | Lime

> Source of truth for design tokens. `packages/ui` mirrors these for React.
> Reference mockups live in `docs/mockups/` (kept private — unshipped design work).

---

## Brand & Philosophy

**Personality:** Aggressive, efficient, unmistakably digital — Minimalist Brutalism × Modern Dark Mode, "machine-first" terminal aesthetic
**Aesthetic target:** developer-tool precision meets high-energy, kinetic interface
**Emotional target:** clarity under pressure for a technical audience (developers, sysadmins, data analysts) — urgency and precision via high contrast, sharp geometry, and vibrant Cyber-Lime accents guiding the eye to primary actions and status

**Default mode:** dark — this is a single dark-theme design, no light mode planned. The "Light mode" table below intentionally mirrors the dark tokens as a fallback (never surfaced in the UI as a distinct theme).

---

## Color Tokens

Full Material Design 3–style token set. React: CSS custom properties under `data-theme="dark"`.

### Dark mode (primary/only theme)

| Token | Value | Usage |
|---|---|---|
| `background` | `#0b1326` | Page background |
| `surface` | `#0b1326` | Elevated surfaces |
| `surface-dim` | `#0b1326` | Dimmed surface |
| `surface-bright` | `#31394d` | Brightest surface |
| `surface-container-lowest` | `#060e20` | Lowest elevation container |
| `surface-container-low` | `#131b2e` | Low elevation container |
| `surface-container` | `#171f33` | Standard container |
| `surface-container-high` | `#222a3d` | High elevation container |
| `surface-container-highest` | `#2d3449` | Highest elevation container |
| `on-surface` | `#dae2fd` | Primary text on surfaces |
| `on-surface-variant` | `#c3c9b2` | Secondary text on surfaces |
| `inverse-surface` | `#dae2fd` | Inverse surface |
| `inverse-on-surface` | `#283044` | Text on inverse surface |
| `outline` | `#8d937e` | Borders, dividers |
| `outline-variant` | `#434938` | Subtle borders |
| `surface-tint` | `#a4d64c` | Tint overlay |
| `primary` | `#fefff1` | Brand primary (near-white, headline emphasis) |
| `on-primary` | `#233600` | Text on primary |
| `primary-container` | `#bef264` | **Cyber-Lime** — primary interactive/CTA background, active states, success indicators (used sparingly, boldly) |
| `on-primary-container` | `#4b6e00` | Text on primary container (dark text on lime) |
| `inverse-primary` | `#476800` | Inverse primary |
| `secondary` | `#bcc7de` | Structural components — sidebars, headers, card backgrounds |
| `on-secondary` | `#263143` | Text on secondary |
| `secondary-container` | `#3e495d` | Secondary container |
| `on-secondary-container` | `#aeb9d0` | Text on secondary container |
| `tertiary` | `#fffdff` | Borders, inactive icons, secondary information |
| `on-tertiary` | `#233144` | Text on tertiary |
| `tertiary-container` | `#d4e2fb` | Tertiary container |
| `on-tertiary-container` | `#566579` | Text on tertiary container |
| `error` | `#ffb4ab` | Error states |
| `on-error` | `#690005` | Text on error |
| `error-container` | `#93000a` | Error container |
| `on-error-container` | `#ffdad6` | Text on error container |
| `primary-fixed` | `#bff365` | Fixed primary tone |
| `primary-fixed-dim` | `#a4d64c` | Fixed primary dim tone |
| `on-primary-fixed` | `#131f00` | Text on fixed primary |
| `on-primary-fixed-variant` | `#354e00` | Text on fixed primary variant |
| `secondary-fixed` | `#d8e3fb` | Fixed secondary tone |
| `secondary-fixed-dim` | `#bcc7de` | Fixed secondary dim tone |
| `on-secondary-fixed` | `#111c2d` | Text on fixed secondary |
| `on-secondary-fixed-variant` | `#3c475a` | Text on fixed secondary variant |
| `tertiary-fixed` | `#d5e3fc` | Fixed tertiary tone |
| `tertiary-fixed-dim` | `#b9c7df` | Fixed tertiary dim tone |
| `on-tertiary-fixed` | `#0d1c2e` | Text on fixed tertiary |
| `on-tertiary-fixed-variant` | `#3a485b` | Text on fixed tertiary variant |
| `surface-variant` | `#2d3449` | Surface variant |

**Component-level color usage (see mockup):**
- Background base: `background` (`#0b1326`)
- Cards/panels: `surface-container` (`#171f33`), 1px border `secondary-container` (`#3e495d`)
- Primary CTA (e.g. "INITIALIZE_VIEW_SYSTEMS"): `primary-container` (`#bef264`) bg, `on-primary-container`-dark text (`#0b1326`), JetBrains Mono, bold/uppercase
- Secondary CTA: transparent bg, 1px `primary-container` border, `primary-container` text
- Focused/active borders: `primary-container` at reduced opacity

### Light mode

Not planned for v1 — mirrors dark mode tokens above (single-theme site).

---

## Typography

**Font families:**
- Headings/body: `Geist` — clean, technical sans-serif; headlines use tight tracking and heavy weight
- Labels/metadata/status codes: `JetBrains Mono` — evokes a coding environment, visually separates technical data from prose
- Fallbacks: `Geist Fallback` (local Arial or its Linux metric twins, with `size-adjust` per weight and Geist's ascent and descent) and `JetBrains Mono Fallback` (local Courier New or its twins). Text first paints in them and does not reflow when the web fonts swap in; `apps/e2e/tests/font-fallback.spec.ts` guards it. Measured values live in `packages/ui/src/typography.css`

**Scale:**

| Token | Size | Weight | Line height | Letter spacing | Usage |
|---|---|---|---|---|---|
| `headline-lg` | 48px (32px mobile) | 700 | 1.1 (mobile 1.2) | -0.02em | Hero |
| `headline-md` | 24px | 600 | 1.3 | — | Section headings |
| `body-lg` | 18px | 400 | 1.6 | — | Lead body text |
| `body-md` | 16px | 400 | 1.5 | — | Body text |
| `label-md` | 14px | 500 | 1.4 | 0.04em | Uppercase controls: buttons, footer links, inline links (max 0.04em, see Voice & copy) |
| `label-sm` | 12px | 500 | 1.4 | normal | Non-control small text, sentence case (e.g. the Connect status line) |

---

## Spacing Scale

4px baseline rhythm ("strict fluid grid" — mathematical order, 8px/16px alignment).

| Token | Value | Usage |
|---|---|---|
| `base` | 4px | Baseline unit |
| `gutter` | 16px | Grid gutter (desktop: 24px, see Layout) |
| `margin` | 24px | Dot-grid background cell |
| `page-margin` | 16px (24px ≥768px) | Page/side margins (header, `.container-max`, footer, mobile nav panel) |
| `container-max` | 1280px | Max content width |

**Rounding:** `0px` everywhere — strictly sharp corners (see Shapes). No rounding scale; brutalist aesthetic rejects rounded corners entirely.

---

## Layout & Grid

- **Desktop:** 12-column grid, 24px gutters, content centered, max-width 1280px
- **Tablet:** 8-column grid, 16px gutters, 24px side margins
- **Mobile:** 4-column grid, 16px gutters, 16px side margins
- Vertical stacks for data, horizontal "command bars" for actions
- Whitespace used for structural isolation of data clusters, not decorative luxury

---

## Elevation & Depth

**Tonal layering + high-contrast outlines** — no soft shadows, with one exception (the Featured Systems glass cards, below):

- Surface 0 (background): `background` (`#0b1326`)
- Surface 1 (cards/panels): `surface-container` (`#171f33`)
- Borders: all elevated elements get a 1px border — `secondary-container` (`#3e495d`) standard, `primary-container` (`#bef264`) at reduced opacity for focused/active state
- Depth reads through color-value shifts and crisp outlines only — flat, "tactical" look

**Exception — glass (13-parallax-glass, 2026-12-20):** the Featured Systems cards are translucent glass over a gradient mesh: `surface-container` at 55% alpha, `backdrop-filter: blur(16px) saturate(150%)`, 1px border of `on-surface` at 16%, a 1px inner top highlight and a soft drop shadow. The mesh is three overlapping radial gradients (lime, `secondary`, `tertiary-container`, 26–38% alpha) that drift at different speeds on scroll. Fallback without `backdrop-filter`: fill at 92% alpha. Text on glass must keep 4.5:1.

---

## Shapes

Strictly **sharp (0px radius)** — buttons, cards, inputs, containers all use right angles; reinforces the brutalist, "constructed"/rigid tone. One exception, by owner decision (13-parallax-glass): the Featured Systems glass cards use a 16px radius (their photo 10px), because glass reads through a rounded edge. Nothing else is rounded.

---

## Component Patterns

### Buttons
- **Primary:** bg `primary-container` (`#bef264`), text `background`-dark (`#0b1326`), `JetBrains Mono` bold/uppercase
- **Secondary:** transparent bg, 1px `primary-container` border, `primary-container` text

### Chips / Status
- `JetBrains Mono` text. Success/Active: lime (`primary-container`) bg, dark text. Error: high-contrast red (`error`) bg, white text.
- Kept in `packages/ui` for a state that actually changes, never as a decorative label. Not used on the landing since 10-identity-polish: no status chip over the hero, no tag over a card, no label over a photo or stat.

### Input Fields
- Bg `surface-container`, 1px border `secondary-container`. Focus: border shifts to `primary-container` with 1px inner stroke.

### Cards
- Sharp corners, bg `surface-container`, 1px border `secondary-container`, no shadow. Headers within cards get a subtle bottom border.

### Lists
- High-density rows, separated by 1px `surface-container` borders. Hover: full-row highlight shifting to `secondary-container`.

### Data Visualizations
- Primary series: `primary-container` (lime). Supporting series: mid/low-contrast neutrals — keep lime as the sole focal point.

### Navigation
- Header: text links, active state = lime (`primary-container`) color change
- Shape is chosen, not a default: wordmark left, numbered links right, 1px rule under (Hallmark gate 42, waived on purpose)

---

## Voice & copy

Settled in 10-identity-polish (Hallmark v2.0.0 polish pass). Each rule names the gate it settles or waives.

- **Terminal voice stays.** Headings and controls in `UPPER_SNAKE`, `>` prompts on fact lines, mono for controls. Mono is the material of the voice, not costume (gate 64, waived).
- **One signature highlight.** The lime, underlined phrase in the hero headline ("PROCESO A TODO") is the only highlighted phrase on the site; no other heading sets a word apart (gate 38iii, waived for this one).
- **No eyebrows.** Nothing short and inert sits above a heading to announce it: no status chip, no category tag over a card, no label over a photo or stat (gate 54). Say the type in the description instead.
- **Plain punctuation.** No middle dots joining items (use commas), no em or en dashes in visible copy (use a colon, a comma or a new sentence), no emoji (gates 63, 19, 30a).
- **Small text.** Uppercase is for controls only, tracked 0.04em or less; any other text at 15px or under is sentence case and untracked (gate 67).

## Motion

Settled in 11-motion with Emil Kowalski's skills (`find-animation-opportunities`, `choreograph`) and made more visible in 12-motion-alive at the owner's request (2026-12-12, intensity "noticeable": 400–700ms per element, never makes the visitor wait to read or click). Every movement names its purpose; everything else stays still. CSS plus a little JS where CSS cannot do it (reveal trigger, terminal text, pointer glow); no library.

**Tokens:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for things entering or responding to the user; `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for things already on screen moving somewhere else. Only `transform` and `opacity` animate, with three exceptions: the hero underline's `background-size` (once, 400ms), the project cards' `border-color` (150ms, hover only) and the pointer glow's `background-position` (a 320px layer, kept on the grid while it moves). Never `transition: all`, never bounce.

| Where | Motion | Purpose |
|---|---|---|
| Hero, on load | headline rises 12px over 600ms (opacity untouched, it is the LCP); subcopy at 100ms and CTAs at 180ms fade and rise 8/6px over 500ms; lime underline draws at 450ms over 400ms | Delight, once per visit |
| Buttons | `:active` scale 0.97, 160ms `--ease-out` transition | Feedback |
| Project cards | lime border eases in over 150ms on hover-capable pointers; focus ring stays instant | Feedback |
| Mobile menu | panel fades in and moves down 8px over 200ms when opened; closes instantly | Prevent a jarring change |
| Nav indicator | slides between links in 250ms `--ease-in-out`; no animation on first placement | Spatial consistency |
| Connect status | types itself (40ms per character) the first time it is fully on screen; then the block cursor blinks 5 times (hard steps) and stays solid | Delight, once |
| Sections (Builder, Featured Systems, Connect) | once per page load, when the section's top edge reaches 80% of the viewport height: heading fades in over 600ms while it decodes (no rise: changing text inside a moving element would count as layout shift), support at 100ms and content at 200ms rise 12px over 500ms (the Builder's photo and stats fade without rising on desktop, where a rise would overflow the fixed-height section); a section already on screen at load never animates; printing shows every section whole | Delight, once per visit |
| Project cards, entrance | desktop: wave by size, biggest first, at 200 / 290 / 360 / 420 / 470ms, rise 16px over 400ms; ends by 870ms. Below 1024px, where the cards run several screens long, each card rises (16px, 400ms) as it reaches the viewport, the right column 60ms after the left | Delight, once per visit |
| Project cards, hover | on hover-capable pointers the card lifts 4px (200ms) and its image scales to 1.04 inside its frame (400ms) | Feedback |
| Section headings | decode: glyphs resolve left to right over 1100ms as the section arrives (owner review: 600ms read too fast); the real text sizes the box and is what assistive tech reads; the hero headline never decodes | Delight, once per visit |
| Pointer glow | on hover-capable pointers the dot grid lights up in lime within 160px of the pointer and trails it; fades when the pointer leaves the window | Delight; the one ambient effect |

**Parallax (13-parallax-glass):** Inicializar, Builder, Sistemas and Conectar each carry three colour layers behind the content that drift at different speeds as the section crosses the viewport (CSS scroll-driven animation, no JS), and the Builder photo drifts inside its frame. Reduced motion or no `animation-timeline` support: layers stay still.

**Never moves:** the hero headline beyond its 11-motion rise (it is the LCP), the secondary button fill, menu links (no stagger), anything looping. The pointer glow is the only ambient effect and it moves only with the pointer. Project images zoom on hover against Hallmark gate 11 by owner decision (12-motion-alive).

**Reduced motion:** movement lives under `prefers-reduced-motion: no-preference`. With `reduce`, nothing slides, rises or scales; fades may stay (sections and cards fade on the same timeline), the underline is already drawn, headings and the status line show whole, cards do not lift or zoom, there is no pointer glow, the cursor is solid.

---

(Further components documented in `packages/ui/src/{component}/README.md` as they're built.)
