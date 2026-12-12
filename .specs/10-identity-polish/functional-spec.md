# Functional Spec — 10-identity-polish

## Summary

Hallmark polish pass on the landing page: keep the system (navy, lime, 0 radius,
Geist + JetBrains Mono) and the layout; remove what reads as generated (eyebrows,
template punctuation, emoji, tracked-caps labels); fix two layout Floor gates; add
a proper social card. No motion (11-motion), no new sections, no new claims.

Hallmark v2.0.0 (commit `04977e1`) is used as a reference at **polish** depth: only
what a gate names changes. Reflex gates kept on purpose are waived on the record
(AC-1, AC-8).

## Acceptance criteria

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

## Scope

**In scope:** copy and CSS listed above, `index.html` social meta, one new image in `public/`, DESIGN.md.

**Out of scope:** all animation (`11-motion`); rewriting the Builder stats copy (owner's call, listed
in the handoff); the `immutable` header on asset 404s; heading voice (UPPER_SNAKE stays); alt text.

## Dependencies

09-audit-fixes. CONSTITUTION P1, P2, P4, P5, P6. Hallmark v2.0.0 (`04977e1`) gates §4, polish depth.

## Edge cases

- 320px: headline with colon still wraps cleanly; no chip leaves a gap above it
- Featured Systems treemap cells at 1024 and 1280 after the inset change
- Social card cached by platforms: first share after deploy may show the old icon until re-scraped

## Risks

- Removing labels cuts content from the Builder stats; the titles carry it. Mitigation: before/after table in review.
- Social scrapers read the apex URL; while apex still 308s to www, check the card resolves through the redirect.
