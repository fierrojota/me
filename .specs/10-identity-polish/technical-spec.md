# Technical Spec — 10-identity-polish

## Approach

Copy, CSS and data-shape edits inside the existing components; no new component, no new
dependency. Tags and labels are removed at the data level (types, i18n keys, props), not
hidden with CSS, so nothing ships that is not shown.

## Design decisions

### DD-1 Remove tags and labels at the source [AC-1, AC-2]

- `Hero.tsx`: drop the `<Chip>` and the `Chip` import.
- `Builder.tsx`: drop the image `<Chip>` and the stat `<Chip>`; `BuilderStat.labelKey` removed from `data/builder.ts`.
- `ProjectCard.tsx`: drop `tag` and `tagVariant` props and the `<Chip>`; `Project.tag` and `tagVariant` removed from `data/projects.ts`; `FeaturedSystems.tsx` stops passing them.
- i18n keys removed from both `es` and `en` `home.json`: `hero.status`, `builder.sourceImageLabel`, `builder.stat1Label`, `builder.stat2Label`, `featuredSystems.*.tag` (key-parity test stays green).
- `Chip` stays in `@me/ui` (Storybook); the web app no longer imports it.

### DD-2 Headline punctuation [AC-1, AC-3]

`hero.headlineSuffix` becomes `": AL CÓDIGO Y A LA VIDA."` and `Hero.tsx` drops the `{' '}`
between the highlight span and the suffix, so the colon sits against "TODO". The highlight span
is unchanged.

### DD-3 Copy edits [AC-3, AC-4]

Before/after for each line (es; en mirrored):

| Key | Before | After |
|---|---|---|
| builder.factSpecialization | `> STACK: React · NestJS · MongoDB · Flutter` | `> STACK: React, NestJS, MongoDB, Flutter` |
| builder.factHuman | `> OFFLINE: Esposo · Papá de dos hijas · Entreno básquetbol 🏀` | `> OFFLINE: Esposo, papá de dos hijas, entreno básquetbol` |
| builder.factPillars | `> PILARES: Ingeniería y carrera · Vida en construcción · Biblioteca` | `> PILARES: Ingeniería y carrera, vida en construcción, biblioteca` |
| featuredSystems.subcopy | `...que diseño y construyo — de principio a fin.` | `...que diseño y construyo de principio a fin.` |
| featuredSystems.jFlow.description | `...Development — un flujo con gates para MongoDB · NestJS · React · Flutter.` | `...Development: un flujo con gates para MongoDB, NestJS, React y Flutter.` |
| featuredSystems.me.description | `Este sitio — fierrojota.com, construido... React · Vite. Open source.` | `Este sitio, fierrojota.com, construido... React y Vite. Open source.` |
| connect.status | `ESPERANDO_CONEXIÓN_ENTRANTE...` | `esperando conexión entrante...` |

Alt text untouched (out of scope).

### DD-4 Label tracking via tokens [AC-4]

`tokens.css`: `--label-md-letter-spacing: 0.05em → 0.04em` (buttons, footer links, GitHub link,
chips, inputs, language toggle all read it); `--label-sm-letter-spacing: 0.1em → normal`
(only the Connect status uses `text-label-sm`). Nav links already inherit `normal`.

### DD-5 Featured Systems inset [AC-5]

Cause: at ≥1024px each `.project-card-cell` has `padding: calc(var(--spacing-gutter-desktop) / 2)`
to make the 24px gap between cards, which also pushes the outer edges 12px in.
Fix: `.featured-systems__grid { margin-inline: calc(var(--spacing-gutter-desktop) / -2); }` at
≥1024px, so outer card edges meet the heading on both sides. The page margin (24px) leaves room;
height and the treemap math are untouched.

### DD-6 Layout hygiene [AC-6]

- `home.css`: `calc(100vh - var(--site-header-height))` → `100svh` (desktop rule only; equal on desktop browsers).
- `index.css`: `html, body { overflow-x: clip; }` (clip, not hidden: keeps the sticky header working
  and creates no scroll container).
- Spacing: literal `16px` / `24px` used as a gap or gutter become `--spacing-gutter` /
  `--spacing-gutter-desktop`; other literals (4, 8, 12, 32...) stay and are listed in the review guide.

### DD-7 Social card [AC-7]

- Template: `.specs/10-identity-polish/social-card/card.html` (1200×630, tokens copied as literals,
  local Geist and JetBrains Mono files), rendered with Playwright Chromium already installed for e2e;
  the command goes in the feature README.
- Output: `apps/web/public/social-card.png`, under 300 KB.
- `index.html`: `og:image` → `https://fierrojota.com/social-card.png`, plus `og:image:width` 1200,
  `og:image:height` 630, `og:image:alt`, `twitter:card` `summary_large_image`.
  `canonical.test.ts` already enforces apex URLs.

### DD-8 DESIGN.md [AC-8]

Typography table (label-md 0.04em, label-sm normal + usage), Chips section (not used on the landing),
new "Voice and copy" rules (no eyebrows or tags, no middle-dot joins, dashes or emoji, sentence-case
non-control labels), the lime hero phrase as the one signature highlight, mono as the voice of
controls, the nav shape as chosen. Each with the Hallmark gate it settles or waives.

## Tests

- `HomePage.test.tsx`: hero test asserts no status chip and the new headline; builder test asserts
  no image label and no stat labels; facts read with commas.
- `ProjectCard.test.tsx`: drop the `tag` prop and its assertion.
- `apps/e2e/tests/audit-fixes.spec.ts`: drop the chip-width part of the AC-7 test (chips no longer
  exist; button and footer checks stay).
- New `apps/e2e/tests/identity-polish.spec.ts`: no `.chip` on the page; visible text has no `·`, `—`,
  `–` or emoji; `.btn`, nav and footer links letter-spacing ≤ 0.04em; Connect status is lowercase and
  untracked; first card's left edge equals the heading's at 1024, 1280 and 1440 (±1px); no horizontal
  scroll at 1920; social meta tags present.

## Files to touch

| File | Change | AC |
|---|---|---|
| `apps/web/src/components/home/Hero.tsx` | drop chip, suffix spacing | AC-1 |
| `apps/web/src/components/home/Builder.tsx` | drop chips | AC-2 |
| `apps/web/src/components/home/ProjectCard.tsx` | drop tag props | AC-2 |
| `apps/web/src/components/home/FeaturedSystems.tsx` | stop passing tags | AC-2 |
| `apps/web/src/data/builder.ts`, `data/projects.ts` | drop label/tag fields | AC-2 |
| `apps/web/src/locales/{es,en}/home.json` | keys removed, copy edits | AC-1–4 |
| `packages/ui/src/tokens.css` | label tracking | AC-4 |
| `apps/web/src/pages/home.css` | grid inset, svh, spacing tokens | AC-5, AC-6 |
| `apps/web/src/index.css` | overflow-x clip | AC-6 |
| `apps/web/index.html` | social meta | AC-7 |
| `apps/web/public/social-card.png` | new | AC-7 |
| `.specs/10-identity-polish/social-card/card.html` | new template | AC-7 |
| `DESIGN.md` | polish rules | AC-8 |
| tests listed above | update / new | AC-1–7 |

## System spec update at finish

Append a `10-identity-polish` entry to `.specs/_system/landing-page.md`; amend the hero AC (no status
chip, headline with colon), the Featured Systems AC (no tags) and the Builder AC (no labels).

## Known gaps / risks

- Mobile Lighthouse uses simulated throttling that moved from 1.1s to 1.5s without a real slowdown
  (observed first paint went 0.87s → 0.51s). Baseline for AC-9: median of 3 runs with system Chrome
  before push (2 of 3 taken: 1.50s, 1.58s).
- Social platforms cache previews; LinkedIn Post Inspector can force a re-scrape after deploy.
