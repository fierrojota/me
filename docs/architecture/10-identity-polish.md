# Architecture — Identity polish

Date: 2026-12-12
Slug: 10-identity-polish

## Architecture Overview

```
Browser loads /
  ↓
index.html      og:image social-card.png 1200×630, twitter:card large       [AC-7]
tokens.css      label-md tracking 0.04em, label-sm normal                    [AC-4]
index.css       html, body { overflow-x: clip }                              [AC-6]
home.css        full-height sections 100svh                                  [AC-6]
  ↓
Hero            headline only (no chip); suffix ": AL CÓDIGO Y A LA VIDA."   [AC-1]
Builder         photo and stat cards without labels; facts joined by commas [AC-2, AC-3]
FeaturedSystems ProjectCard without tag; grid pulled out by half a gutter    [AC-2, AC-5]
Connect         status lowercase, untracked; footer wordmark untracked       [AC-4]
```

## Design decisions

- **DD-1 — Remove at the source.** Tags and labels leave the data types, props and i18n keys (both languages, for the parity test), not just the markup or CSS. [AC-1, AC-2]
- **DD-2 — Colon against the highlight.** The JSX space between the lime span and the suffix goes; the suffix starts with the colon. [AC-1]
- **DD-4 — Tracking via tokens.** One token change reaches every control that reads `label-md`. [AC-4]
- **DD-5 — Negative inline margin on the treemap grid.** Cells pad themselves by half a gutter to make the gap between cards; pulling the grid out by the same amount aligns the outer edges without touching the treemap math. [AC-5]
- **DD-6 — `clip`, not `hidden`.** Clipping makes no scroll container, so the sticky header and scroll-snap keep working. [AC-6]
- **DD-7 — Social card from a template in the spec folder.** Only the PNG ships; the HTML and render script stay with the spec so it can be regenerated. [AC-7]

## Known gaps

- Chip CSS still ships through the `@me/ui` CSS entry (542 bytes) though the web app no longer renders a chip.
- The hero's vertical space reads empty without the chip; changing it is a layout change, outside polish depth.
