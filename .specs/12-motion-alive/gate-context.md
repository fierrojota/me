# Gate Context — 12-motion-alive
<!-- Prose in the project's Spec language; headings, IDs, gate vocabulary and code stay English — see references/language-contract.md -->

> Current gate state: exactly one block per gate, in gate order. Subsequent skills read this file first.
> Superseded and reopened blocks move to `gate-log.md` — nothing is discarded.

[FUNCTIONAL SPEC] approved 2026-12-12
  → key decisions: owner chose all four (section reveals, card wave + hover lift/zoom, heading decode + typed status, pointer-lit dot grid) at "noticeable" intensity; once per page load; hidden state only after JS; Hallmark gate 11 (image zoom) overridden by owner

[TECHNICAL SPEC] approved 2026-12-12
  → architecture: useReveal hook (idle/pending/play, IO once, hidden only when off screen after JS); CSS keyframes by delay; .project-card__media wrapper for hover zoom; TerminalText overlay (decode/type) over real text; PointerGlow 320px follower aligned to the grid

[TASK PLAN] approved 2026-12-12
  → 8 tasks, ui layer only; all 9 ACs covered; manual review in review/web.md

[BUILD] completed 2026-12-12
  → 8/8 tasks; deviation: section headings fade while decoding instead of rising (text changing inside a rising element counts as CLS in Chrome); decode overlay start-aligned for the same reason; typing cursor drawn as the typed span end border; pointer-glow dots 1.5px

[BUILD] amended 2026-12-12
  → owner review: heading decode 600ms read too fast; raised to 1100ms (AC-4 amended)

[QA] green 2026-12-12
  → automated checks pass; owner confirmed review/web.md 1–8 after the decode change; live Lighthouse pending deploy

[REVIEW] approved 2026-12-12
  → 0 critical, 2 major, 5 minor; all fixed: Builder bottom row fades on desktop (no overflow during entrance), print shows unseen sections, glow re-places on re-entry, matchMedia stub in tests, armed only on the status line, tighter e2e, spec/DESIGN drift amended

[FINISH] completed 2026-12-12
  → docs, changelog, system spec entry; push to production next, live Lighthouse after deploy
