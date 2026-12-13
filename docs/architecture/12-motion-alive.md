# Architecture — Motion alive

Date: 2026-12-12
Slug: 12-motion-alive

## Architecture Overview

```
useReveal(ref)       idle if on screen at mount; else pending + IntersectionObserver    [AC-1]
                     (bottom margin -20%), flips to play once, then disconnects
Section              data-reveal={phase}                                                 [AC-1]
home.css             [data-reveal='pending'] .reveal { opacity: 0 }                      [AC-1]
                     [data-reveal='play'] .reveal: fade (+ rise under no-preference),
                     lead 0 / support 100ms / content 200ms; cards --reveal-delay by size [AC-1, AC-2]
                     hover-capable fine pointer: card translateY(-4px) 200ms,
                     .project-card__media clip + image scale(1.04) 400ms                [AC-3]
TerminalText         real text stays in the DOM (transparent while running);             [AC-4, AC-5]
                     aria-hidden overlay decodes (1100ms) or types (40ms/char) via rAF
Connect              status observer (threshold 1) starts typing; onDone sets data-seen,
                     which starts 11-motion's cursor blink                               [AC-5]
PointerGlow          fixed 320px layer, lerp 0.18 in rAF, mask radial;                   [AC-6]
                     mouse pointers only, removed on mouseout
reduced motion       fades only; no decode, typing, lift, zoom or glow                   [AC-7]
print                pending sections and overlays reset to the real text                [MJ2]
```

## Design decisions

- **Hidden only after JS decides.** `pending` is set by the hook, and only for a section that is off screen at mount. No-JS, failed JS and landing on `/#connect` all show content at once. [AC-1]
- **Headings fade, they do not rise.** Chrome counts text changing inside a transforming element as a layout shift; the decode is the heading's motion. [AC-1, AC-4]
- **Overlay, not text replacement.** The real heading keeps its text and size; the decode draws in an `aria-hidden`, start-aligned, `contain: layout paint` overlay, so assistive tech reads one final name and nothing shifts. [AC-4]
- **Typed cursor is a border.** An inline cursor that advances counts as a shift; the typed span's `border-inline-end` does not. [AC-5]
- **Builder bottom row fades on desktop.** A 12px rise overflowed the fixed-height section at 1024×768 and flashed classic scrollbars. [MJ1]
- **Glow as one moving layer.** A 320px masked layer translated with `transform` and counter-offset `background-position` keeps the dots aligned with the grid without repainting the page. [AC-6]
- **Order by size, shrinking gaps.** Cards wave 200/290/360/420/470ms so the group reads as one gesture (Emil `choreograph`). [AC-2]

## Known gaps

- ~~On phones the card wave starts when the section enters, so lower cards may finish before they are scrolled into view.~~ Fixed 2026-12-13: below 1024px each card has its own `useReveal` (`data-card`) and rises as it reaches the viewport, the right column 60ms behind; the section wave drives cards only at desktop sizes.
- A section jumped over instantly (End key, `scrollTo`) stays pending until scrolled back into view; it is off screen meanwhile.
- Real Windows Chrome not tested; classic scrollbars were forced in Chromium on macOS.
