# Functional Spec — 11-motion

## Summary

CSS-only motion for the landing page, chosen with Emil Kowalski's skills (`find-animation-opportunities`,
`choreograph`, `animate`): a one-time hero entrance, press feedback, eased hover and menu entry, a
calmer nav indicator and a short-lived terminal cursor. Every movement names its purpose; everything
else stays still. Also makes the hero fill the first screen on phones so the headline is the LCP
again (closes the 10-identity-polish AC-9 deviation). No animation library (P1, P2).

## Acceptance criteria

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

## Scope

**In scope:** the motion above, the mobile hero height, motion tokens, DESIGN.md Motion section.

**Out of scope (rejected on purpose):** reveal-on-scroll for sections (frequent, delays reading); zoom on
project images (Hallmark 11); lime fill on the secondary button (decoration); staggered menu links (menu
is used for speed); parallax, cursor effects or ambient loops; any JS animation library.

## Dependencies

10-identity-polish. CONSTITUTION P1, P2, P4, P5. Emil skills (emil@emilkowalski 1.0.0). DESIGN.md Voice & copy.

## Edge cases

- Headline wrapping to 3–4 lines at 320px: the underline draws across each line of the phrase
- Fast taps on a button: the press scale retargets, never restarts from scratch
- Opening and closing the menu quickly: no stuck half-visible panel
- Landing with a `#connect` hash: the cursor still blinks when the section is reached on load

## Risks

- A taller mobile hero pushes the Builder down one screen; content and order stay the same.
- `@starting-style` and `::details-content` support varies; the fallback is today's instant behavior.
