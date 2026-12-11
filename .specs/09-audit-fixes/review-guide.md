# Review Guide — 09-audit-fixes
Generated: 2026-12-10

## Environment

```bash
pnpm --filter @me/web dev              # :3001
```

No API, no MongoDB, no Docker — web-only feature (`PRODUCT.md` Layers: web).

**Required env vars for this feature:** none new.

**Seed data:** none.

## Per-Layer Testing Docs

Run in this order: web (the infra task has no review file of its own; its checks are sections 6 and 7 of the web doc).

| Layer | File | ACs covered |
|-------|------|-------------|
| Web   | [review/web.md](review/web.md) | AC-1 – AC-9 |

_No API/mobile/admin/e2e review doc — no flow crosses an API. Playwright coverage is task ui-7 (`apps/e2e/tests/audit-fixes.spec.ts`)._

## Approval Criteria

Web checklist green → feature approved for `/j-flow-review`.
Any blocker found → run `/j-flow-build --fix`, then re-run `/j-flow-qa`.

Two checks cannot be closed locally: AC-4 needs a Vercel preview deployment, and AC-5 needs the owner to switch the primary domain in Vercel.
