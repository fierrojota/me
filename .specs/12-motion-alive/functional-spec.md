# Functional Spec — 12-motion-alive

## Goal
The site feels alive while you move through it: sections arrive, cards react, headings
and the status line behave like a terminal, and the dot grid answers the pointer.
Intensity "noticeable": 400–700ms per element, never makes the visitor wait to read or click.

## Actors
Visitor on desktop (mouse) or phone (touch); visitor with reduced motion.

## Acceptance criteria

### AC-1 Sections arrive once
**Given** The Builder, Featured Systems or Connect section enters the viewport for the first time
**Then** its heading fades in over 600ms (amended at build: it fades in place while it decodes
instead of rising 16px, see qa-report); the subcopy follows at +100ms and the content at +200ms
(fade + 12px rise, 500ms); everything but the heading's decode (1100ms, AC-4) settles within 900ms
**And** it never animates again during that page load
**And** a section already on screen at load appears without animation
**And** with JavaScript off or failed, every section is visible

### AC-2 Project cards enter as a wave
**Given** the Featured Systems section arrives
**Then** the five cards fade and rise 16px in order of size (spec-kit first, ME last), with
gaps that shrink (about 0, 90, 160, 220, 270ms); all cards are settled within 900ms of the
section starting
**And** every card is clickable as soon as it is visible

### AC-3 Cards respond to the pointer
**Given** a hover-capable fine pointer is over a project card
**Then** the card lifts 4px over 200ms, its image scales to 1.04 inside its frame over 400ms,
and the lime border eases in as today
**And** leaving reverses it without a jump, even mid-animation
**And** touch devices get none of this; keyboard focus keeps the instant focus ring

### AC-4 Headings decode
**Given** the Builder, Featured Systems or Connect heading arrives (AC-1)
**Then** its characters cycle through terminal glyphs and resolve left to right within 1100ms (amended 2026-12-12 after owner review: 600ms read too fast)
**And** the heading's box does not change size while decoding (no layout shift)
**And** assistive technology reads the final heading text only, once
**And** the hero headline is not affected

### AC-5 The status line types itself
**Given** the Connect status line is fully on screen for the first time
**Then** "esperando conexión entrante..." types character by character within 1.2s, and the
block cursor then blinks 5 times and stays solid (as in 11-motion)
**And** the line reserves its full width from the start; assistive technology reads the whole text

### AC-6 The dot grid follows the pointer
**Given** a hover-capable fine pointer moves anywhere on the page
**Then** the background dots within about 160px of the pointer light up in lime, fading with
distance, and the glow trails the pointer smoothly
**And** the glow fades out when the pointer leaves the window
**And** touch devices show the grid as today

### AC-7 Reduced motion
**Given** the visitor prefers reduced motion
**Then** sections and cards appear without rising (a fade is allowed), headings show their text
at once, the status line appears whole, cards do not lift or zoom, and there is no pointer glow

### AC-8 Documented
**Then** DESIGN.md Motion lists each new movement with its purpose and timing, and the
"Never moves" list drops sections on scroll, project images and the ambient exception for the
pointer glow, with the reason (owner decision, 2026-12-12)

### AC-9 Quality does not regress
**Then:**
- Lint, type-check, unit, e2e and Storybook build pass; e2e covers AC-1 to AC-7
- CLS stays 0; sections still fit at 1024×768, 1280×720, 1440×900 (P5)
- Pointer glow and card hover hold 60fps on desktop Chrome (no long frames over 50ms while moving)
- Live Lighthouse: desktop 100 in all four; mobile performance median of 3 is 99 or more;
  hero headline stays the LCP element
- JS added stays under 2 kB gzip

## Scope
**In:** the motion above, its tokens, DESIGN.md Motion, tests.
**Out:** any animation library; page transitions; parallax; looping animation other than the
pointer glow; changes to the hero entrance, buttons, menu or nav indicator from 11-motion.

## Dependencies
11-motion. CONSTITUTION P1, P2, P4, P5. Emil skills (choreograph, animate). DESIGN.md Motion.

## Edge cases
- Fast scroll past several sections: each ends fully visible; nothing stays hidden
- Landing on /#featured-systems or /#connect: that section shows at once, the rest still arrive
- Resize between phone and desktop mid-visit: no stuck hidden state
- Every section starts its entrance when its top edge reaches 80% of the viewport height (so a tall mobile section starts once its top fifth of a screen is showing)

## Risks
- Scroll reveals hide content until seen; a bug there hides the page. Mitigation: hidden state
  only after JS runs, plus an e2e that scrolls fast to the bottom and checks all text visible.
- The pointer glow repaints a full-screen layer; measured in AC-9, dropped if it misses 60fps.
