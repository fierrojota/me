# Gate Context — 10-identity-polish
<!-- Prose in the project's Spec language; headings, IDs, gate vocabulary and code stay English — see references/language-contract.md -->

> Current gate state: exactly one block per gate, in gate order. Subsequent skills read this file first.
> Superseded and reopened blocks move to `gate-log.md` — nothing is discarded.

[FUNCTIONAL SPEC] approved 2026-12-11
  → key decisions: Hallmark polish depth (system and layout stay); remove eyebrows, card tags, middle dots, dashes, emoji, tracked-caps labels; waive 38iii (lime hero phrase as signature), 64 (mono controls), 42 (nav shape); Connect status kept lowercase for 11-motion cursor; social card 1200x630; svh + overflow clip + spacing tokens; Builder stats copy left to owner

[TECHNICAL SPEC] approved 2026-12-11
  → architecture: copy, CSS and data-shape edits in existing components; tags/labels removed at data level (types, i18n keys, props); label tracking via tokens; grid negative margin for the 12px inset; social card rendered from a template kept in the spec folder
  → patterns: remove at the source not with CSS; overflow-x clip over hidden; svh for full-height sections

[TASK PLAN] approved 2026-12-11
  → 7 tasks in 1 layer (ui), 9 ACs covered, none uncovered
  ⚠ smoke check ui 2026-12-11 — committed under the plan approval; agent compared 1440x900 before/after screenshots and measured AC-5, AC-6 and P5 in a local browser; owner manual check pending (review/web.md)
  → AC-9 baseline: live mobile Lighthouse LCP median 1579 ms (1498, 1579, 1596), system Chrome 158, before deploy

[BUILD] completed 2026-12-11
  → layers: ui ✓ (f69b107)

[QA] green 2026-12-12
  → automated checks pass; owner confirmed review/web.md 1–5, 7 and the card PNG; AC-7 platform preview and AC-9 live Lighthouse pending deploy

[REVIEW] approved 2026-12-12
  → fresh-context Opus reviewer: 0 Critical, 2 Major, 6 Minor; Majors and 4 Minors fixed in 80bd893; dashes outside the page fixed in 908e86b (owner decision); Chip CSS in the bundle left as a known gap

[FINISH] completed 2026-12-12
  → docs: feature README, architecture and feature docs, CHANGELOG, landing-page system spec amended (hero chip, card tags, Builder labels, chip width) and 10 ACs appended
  ⚠ post-deploy 2026-12-12 — AC-9 mobile deviation accepted: performance 98 (LCP median 2.24s vs 1.58s); Builder photo became the mobile LCP element after the hero lost the chip; lazy loading removed from it; full-screen mobile hero or prerender left for later features
