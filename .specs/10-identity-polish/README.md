# Identity polish

**Slug:** 10-identity-polish
**Branch:** main (trunk-based)
**PR:** none (solo repo, no pull requests)
**Merged:** 2026-12-12 (commits f69b107, 80bd893, 908e86b)

## Summary

A Hallmark v2.0.0 (`04977e1`) polish pass on the landing page: the system (navy, lime, 0 radius, Geist + JetBrains Mono) and the layout stay; what reads as generated goes. No status chip, card tags or Builder labels; commas instead of middle dots; no dashes or emoji; uppercase only on controls and tracked 0.04em or less. Featured Systems cards now line up with their heading, and shared links show a proper social card. Motion follows in `11-motion`.

## Acceptance Criteria

| AC | Description | Status |
|----|-------------|--------|
| AC-1 | Hero opens on the headline; colon instead of dash; one lime phrase | ✓ |
| AC-2 | No eyebrows or category tags | ✓ |
| AC-3 | No middle dots, dashes or emoji in visible copy | ✓ (also title, `og:title`, `llms.txt`, manifest) |
| AC-4 | Uppercase controls ≤ 0.04em; small text sentence case, untracked | ✓ |
| AC-5 | Featured Systems cards meet the heading at ≥1024px | ✓ |
| AC-6 | `svh`, `overflow-x: clip`, spacing tokens, no other visible change | ✓ |
| AC-7 | 1200×630 social card and meta | ✓; platform preview pending after deploy |
| AC-8 | DESIGN.md records the polish | ✓ |
| AC-9 | Quality gates, P5 fit, Lighthouse holds | ✓; live Lighthouse pending after deploy |

## Waived on purpose (Hallmark Reflex gates)

38iii lime hero phrase (the one signature highlight), 64 mono controls (the terminal voice), 42 nav shape (chosen). Recorded in DESIGN.md › Voice & copy.

## Files Added / Modified

| File | Change |
|------|--------|
| `apps/web/src/components/home/{Hero,Builder,ProjectCard,FeaturedSystems}.tsx` | chips, tags and labels removed; headline suffix joined to the highlight |
| `apps/web/src/data/{builder,projects}.ts` | `labelKey`, `tag`, `tagVariant` removed |
| `apps/web/src/locales/{es,en}/home.json` | keys removed, copy edits |
| `packages/ui/src/tokens.css` | `label-md` 0.04em, `label-sm` normal |
| `apps/web/src/pages/home.css` | grid half-gutter pull, `svh`, spacing tokens, headline margin, footer wordmark untracked, chip rules removed |
| `apps/web/src/index.css` | `overflow-x: clip` on `html`, `body` |
| `apps/web/index.html`, `public/llms.txt`, `public/manifest.json` | social meta, no dashes |
| `apps/web/public/social-card.png` | new |
| `DESIGN.md` | typography table, Chips, Navigation, Voice & copy |
| tests | `HomePage.test.tsx`, `ProjectCard.test.tsx`, `audit-fixes.spec.ts` updated; `identity-polish.spec.ts` new |

## Regenerating the social card

From the repo root: `node .specs/10-identity-polish/social-card/render.cjs` (needs the e2e Playwright Chromium). Edit `social-card/card.html` first if the headline changes.

## Test Coverage

- Unit: `pnpm test` (web 48, ui 41)
- E2E (Playwright): `pnpm --filter @me/e2e test` (29, 11 new in `identity-polish.spec.ts`)
