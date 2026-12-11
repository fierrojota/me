# Gate Context — 09-audit-fixes
<!-- Prose in the project's Spec language; headings, IDs, gate vocabulary and code stay English — see references/language-contract.md -->

> Current gate state: exactly one block per gate, in gate order. Subsequent skills read this file first.
> Superseded and reopened blocks move to `gate-log.md` — nothing is discarded.

[FUNCTIONAL SPEC] approved 2026-12-10
  → key decisions: audit bugs only (margins, mobile menu hit area + close, /assets 404, canonical host, reduced-motion scroll, button/chip/footer consistency, docs drift); apex fierrojota.com is primary (owner switches it in Vercel); social card, identity and motion deferred to 10/11

[TECHNICAL SPEC] approved 2026-12-10
  → architecture: CSS + small wiring only; new --page-margin token applied on .container-max, header and footer; Nav keeps <details> with close-on-link-click and one Escape handler; vercel.json rewrite excludes /assets/; canonical host needs no repo change (owner switches primary domain in Vercel)
  → patterns: margin on the container not the section, app-level position: static to anchor the mobile panel to the sticky header, smooth scroll gated by prefers-reduced-motion, negative-lookahead rewrite over middleware

[TASK PLAN] approved 2026-12-10
  → 8 tasks across 2 layers (ui 7, infra 1), 9 ACs covered, none uncovered
  ⚠ smoke check ui 2026-12-11 — owner approved the commit without reporting a manual check; agent measured AC-1, AC-2, AC-3, AC-6, AC-7 in a local browser
  ⚠ smoke check infra 2026-12-11 — no review file; AC-4 pending on a Vercel preview

[BUILD] completed 2026-12-11
  → layers: ui ✓ infra ✓
  → ui-6 (AC-8) edited PRODUCT.md and .specs/README.md, both git-ignored: local only, not in a commit

[QA] green 2026-12-11
  → 106 tests passing (47 web unit, 41 ui, 18 e2e), checklist 7/9; AC-5 and the Lighthouse half of AC-9 wait for deploy and the owner's domain switch
  → owner confirmed the manual checklist and the 404 on the Vercel preview (AC-4); the 404's Cache-Control was not recorded

[REVIEW] approved 2026-12-11
  → constitution: ✓ 6 principles checked (P6 N/A)
  → ponytail: skipped — not run (separate Opus reviewer session instead)
  → 2 findings resolved: DESIGN.md spacing table fixed (ffa9cb1); Escape-scope limit documented in the landing-page system spec

[FINISH] completed 2026-12-11
  → feature README, CHANGELOG [Unreleased] Fixed entries, architecture and feature docs, agent memory, landing-page system spec (AC-1/AC-9 amended, 09 ACs appended)
  → integration: trunk-based, pushed main to origin (deploys to production); short-lived preview/09-audit-fixes deleted
  → open after deploy: owner switches the primary domain to the apex in Vercel (AC-5); live Lighthouse run (AC-9)
