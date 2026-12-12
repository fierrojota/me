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
