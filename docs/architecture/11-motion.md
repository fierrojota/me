# Architecture — Motion

Date: 2026-12-12
Slug: 11-motion

## Architecture Overview

```
tokens.css      --ease-out, --ease-in-out                                     [AC-1]
home.css        hero keyframes: h1 rise 0ms, subcopy 100ms, CTAs 180ms,       [AC-2]
                underline background-size 450ms; fill-mode backwards
                hero min-height 100svh minus header below 1024px              [AC-3]
                card border-color 150ms, hover-capable pointers only          [AC-5]
                .connect[data-seen] cursor: 1s steps(1) × 5                   [AC-8]
button.css      :active scale(0.97), transform 160ms                          [AC-4]
nav.css         [open] panel: nav-panel-in 200ms; indicator 250ms when ready  [AC-6, AC-7]
Nav.tsx         ready after the first placement's next frame                  [AC-7]
Connect.tsx     IntersectionObserver on the status line, threshold 1          [AC-8]
all of it       under prefers-reduced-motion: no-preference; fades only under reduce [AC-9]
```

## Design decisions

- **CSS only.** Keyframes for one-shot entrances, transitions for anything the user can retrigger (they retarget instead of restarting). No library (P1, P2).
- **The headline never fades.** It is the LCP element; it only rises, so the paint that counts happens at first frame. [AC-2]
- **Underline as a background strip.** `text-decoration` cannot draw left to right; a `linear-gradient` background with animated `background-size` can, and wraps line by line. Forced-colors mode drops backgrounds, so it falls back to a real underline there. [AC-2]
- **Fill-mode backwards.** Holds the start state through each delay and leaves no transform behind, so no lasting stacking contexts. [AC-2]
- **Mobile hero height.** Pushing the Builder photo below the first screen makes the headline the mobile LCP again (it became the photo in 10-identity-polish). [AC-3]
- **Keyframes for the menu, not `@starting-style`.** The panel never passes through `display: none` inside `<details>`. [AC-6]
- **Indicator ready state.** Scheduled once via a ref so adding the transition class never re-runs the measuring effect. [AC-7]
- **Observe the status line, not the section.** On phones half the section is on screen well before the line. [AC-8]

## Known gaps

- ~~Loading `/#connect` slides the indicator through each section while the page scrolls.~~ Fixed 2026-12-12: `HomePage` makes the first hash jump instant in a layout effect, before the header's active-section effect runs.
- `background-size` is not composite-only; it runs once for 400ms over one phrase.
