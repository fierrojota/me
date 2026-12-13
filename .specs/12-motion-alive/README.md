# Motion alive

**Slug:** 12-motion-alive
**Branch:** main (trunk-based)
**PR:** none (solo repo, no pull requests)
**Merged:** 2026-12-12 (commits f00ecbd, 5a66e68, d755848, 719c141)

## Summary

The owner wanted the site to feel alive, beyond 11-motion's restraint. Four effects at a noticeable but short intensity: sections arrive once as a wave when scrolled into view, project cards enter in order of size and respond to the mouse, headings decode and the Connect status types itself like a terminal, and the background dot grid lights up around the mouse. CSS keyframes and transitions plus about 1.2 kB of JS (one hook, two small components). Nothing is hidden before JS runs, sections on screen at load never animate, and reduced motion keeps fades only.

## Acceptance Criteria

| AC | Description | Status |
|----|-------------|--------|
| AC-1 | Sections arrive once; on-screen-at-load and no-JS stay visible | ✓ (heading fades instead of rising, see qa-report) |
| AC-2 | Card wave by size, all settled within 900ms | ✓ |
| AC-3 | Card lift 4px and image zoom 1.04, mouse only, reverses without a jump | ✓ |
| AC-4 | Headings decode in 1100ms, no layout shift, final text for assistive tech | ✓ (600ms raised to 1100ms at owner review) |
| AC-5 | Status line types itself, then the cursor blinks | ✓ |
| AC-6 | Dot grid lights up around the mouse, fades on leave, none on touch | ✓ |
| AC-7 | Reduced motion: fades only | ✓ |
| AC-8 | DESIGN.md Motion updated, Never-moves list revised with the reason | ✓ |
| AC-9 | Quality gates, CLS 0, 60fps, JS under 2 kB | ✓ locally; live Lighthouse after deploy |

## Files Added / Modified

| File | Change |
|------|--------|
| `apps/web/src/hooks/useReveal.ts` (+ test) | idle / pending / play phase per section, one IntersectionObserver |
| `apps/web/src/lib/terminal-frame.ts` (+ test) | decode and type frames |
| `apps/web/src/components/home/TerminalText.tsx` (+ test) | overlay that decodes or types over the real text |
| `apps/web/src/components/home/PointerGlow.tsx` | lime dot layer that follows the mouse |
| `apps/web/src/components/home/{Section,Builder,FeaturedSystems,Connect,ProjectCard}.tsx` | reveal wiring, card media frame |
| `apps/web/src/pages/home.css`, `apps/web/src/index.css` | reveal, hover, terminal text, glow, print |
| `apps/web/src/setup-tests.ts` | no-op `matchMedia` for jsdom |
| `apps/e2e/tests/motion-alive.spec.ts` | new, 17 tests |
| `apps/e2e/tests/motion.spec.ts` | card transition now includes transform |
| `DESIGN.md` | Motion section |

## Review

Fresh-context Opus review: changes requested, 0 critical, 2 major, 5 minor; all fixed in 719c141. See `review-findings.md`.
