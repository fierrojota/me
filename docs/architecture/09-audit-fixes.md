# Architecture — Audit fixes

Date: 2026-12-11
Slug: 09-audit-fixes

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

## Design decisions

- **DD-1 — New `--page-margin` token instead of making `--spacing-margin` responsive.** `--spacing-margin` also sizes the dot grid; changing it would alter the background on phones. [AC-1]
- **DD-2 — Margin on `.container-max`, not on `.section`.** Sections own full-bleed backgrounds and Connect's footer is a full-bleed sibling of the container; section padding would inset both. [AC-1]
- **DD-3 — Keep `<details>`, close on Escape with one `onKeyDown`.** Rejected: Popover API (native Escape and focus return), because browsers without it (Safari < 17) would render the menu permanently open over the hero, and it needs a rewrite of the primitive, its tests and the desktop `display: contents` unwrap. This amends landing-page AC-9's "no custom keydown handling" to "no focus trap; one Escape handler on the disclosure". [AC-3]
- **DD-4 — Full-width panel via an app-level `position: static` on `.nav`,** not a bleed variable inside the primitive. The header owns the padding that caused the inset, so the header fixes it. [AC-3]
- **DD-5 — Negative-lookahead rewrite rather than middleware.** One config line; no runtime code. [AC-4]
