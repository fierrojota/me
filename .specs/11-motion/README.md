# Motion

**Slug:** 11-motion
**Branch:** main (trunk-based)
**PR:** none (solo repo, no pull requests)
**Merged:** 2026-12-12 (commits bf9939b, 3d59805)

## Summary

CSS-only motion with a purpose for each movement, picked with Emil Kowalski's skills (`find-animation-opportunities`, `choreograph`) and reviewed against `review-animations`. Two easing tokens; a one-time hero entrance that never fades the LCP headline; press, hover, menu and nav-indicator feedback; a terminal cursor on the Connect status. The hero now fills the first screen on phones so the headline is the mobile LCP again. Everything has a reduced-motion variant.

## Acceptance Criteria

| AC | Description | Status |
|----|-------------|--------|
| AC-1 | Easing tokens, DESIGN.md Motion section | ✓ |
| AC-2 | Hero entrance once, ends by 850ms, headline never fades | ✓ |
| AC-3 | Hero fills the first phone screen; headline is the LCP | ✓ locally; live Lighthouse after deploy |
| AC-4 | Press scale 0.97, 160ms | ✓ |
| AC-5 | Card border eases in on hover, focus ring instant | ✓ |
| AC-6 | Mobile menu entry 200ms, instant close | ✓ |
| AC-7 | Nav indicator 250ms, no animation on load | ✓ (`/#connect` load gap fixed after release, 2026-12-12) |
| AC-8 | Cursor blinks five times once seen, hidden from screen readers | ✓ |
| AC-9 | Reduced motion: nothing moves | ✓ |
| AC-10 | Quality gates and Lighthouse | ✓; live Lighthouse after deploy |

## Rejected on purpose

Reveal-on-scroll for sections, zoom on project images, lime fill on the secondary button, staggered menu links, parallax, ambient loops, any JS animation library.

## Files Added / Modified

| File | Change |
|------|--------|
| `packages/ui/src/tokens.css` | `--ease-out`, `--ease-in-out` |
| `packages/ui/src/components/button.css` | press scale |
| `packages/ui/src/components/nav.css` | menu entry keyframes, indicator transition after ready |
| `packages/ui/src/components/Nav.tsx` (+ test) | `ready` state scheduled once |
| `apps/web/src/pages/home.css` | hero entrance, drawn underline (forced-colors fallback), mobile hero height, card border transition, cursor |
| `apps/web/src/components/home/Connect.tsx` (+ test) | `data-seen` from an observer on the status line |
| `apps/web/src/setup-tests.ts` | no-op IntersectionObserver for jsdom |
| `apps/e2e/tests/motion.spec.ts` | new, 15 tests |
| `DESIGN.md` | Motion section |

## Review

Fresh-context Opus review: approved, 0 critical, 0 major, 8 minor; 7 fixed, 1 predates the feature. See `review-findings.md`.
