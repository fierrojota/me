# Gate Context — 11-motion
<!-- Prose in the project's Spec language; headings, IDs, gate vocabulary and code stay English — see references/language-contract.md -->

> Current gate state: exactly one block per gate, in gate order. Subsequent skills read this file first.
> Superseded and reopened blocks move to `gate-log.md` — nothing is discarded.

[FUNCTIONAL SPEC] approved 2026-12-12
  → key decisions: CSS only; one-time hero entrance (headline transform only, subcopy +80ms, CTAs +140ms, lime underline draw); press scale 0.97; eased card border; menu entry via @starting-style, instant close; nav indicator 250ms ease-in-out with no first-load animation; cursor blinks 5x then solid; mobile hero fills the first screen to restore the headline as LCP; rejected: scroll reveals, image zoom, secondary-button fill, menu stagger, ambient loops

[TECHNICAL SPEC] approved 2026-12-12
  → architecture: CSS transitions/keyframes on two easing tokens; hero timeline 0/100/180ms + underline at 450ms (ends 850ms); menu entry via keyframes on [open] (not @starting-style); indicator transition enabled after first measure; Connect IntersectionObserver sets data-seen for the cursor
  → patterns: movement only under prefers-reduced-motion: no-preference; transitions for interruptible states, keyframes for one-shot entrances

[TASK PLAN] approved 2026-12-12
  → 7 tasks in 1 layer (ui), 10 ACs covered, none uncovered
  ⚠ smoke check ui 2026-12-12 — committed under the plan approval; agent checked six frames of the hero entrance, the phone first screen and P5 fit in a local browser; owner manual check pending (review/web.md)

[BUILD] completed 2026-12-12
  → layers: ui ✓ (bf9939b)

[QA] green 2026-12-12
  → automated checks pass; owner confirmed review/web.md 1–8; live Lighthouse pending deploy

[REVIEW] approved 2026-12-12
  → fresh-context Opus reviewer: 0 critical, 0 major, 8 minor; 7 fixed (3d59805), M5 predates the feature, recorded as a known gap

[FINISH] completed 2026-12-12
  → docs 4a50065; system spec landing-page amended (AC-13 mobile hero, reduced-motion note) and 11 entry appended with the /#connect known gap
