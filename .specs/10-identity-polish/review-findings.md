# Review Findings — 10-identity-polish
Date: 2026-12-12
Commit: f69b107 (parent da31008)

**Verdict: changes requested** (0 Critical, 2 Major, 6 Minor). Both Majors are cheap, and none of the findings breaks the page. They are places where the ACs, as written, are not met.

## Critical (must fix before approval)

None.

## Major (should fix)

### M1. The review guide is missing the lists that AC-3 and AC-6 require
- **Where:** `.specs/10-identity-polish/review-guide.md:1-5`, `.specs/10-identity-polish/review/web.md:14`
- **What is wrong:** AC-3 says "Every changed line is listed before/after in the review guide". AC-6 and DD-6 say off-scale spacing literals "stay and are listed in the review guide". The review guide is 5 lines and has neither list. `web.md:14` points at the DD-3 table in `technical-spec.md` instead, but that table covers `es` only ("en mirrored"). The `en` edits are listed nowhere, and one of them is not a mirror of anything in the table: `"Engineering & career"` became `"Engineering and career"` (`apps/web/src/locales/en/home.json`, `builder.factPillars`).
- **Failure scenario:** At finish, the owner or the next reviewer cannot answer two questions from the guide. Which `en` strings changed? Which spacing literals were kept on purpose and which were missed? QA marked AC-3 and AC-6 green without either list.
- **Fix:** Add a before/after table for both locales to `review-guide.md`. You can copy it from the commit's `home.json` diffs: 7 keys per locale, plus the headline suffix. Add the list of spacing literals kept on purpose. `grep -nE "(padding|margin|gap)[a-z-]*:.*[0-9]+px" apps/web/src/pages/home.css` gives 19 lines; m3 lists the 8 among them that equal a token.
- **Verified by:** reading both files, and `git show f69b107 -- apps/web/src/locales/en/home.json`.

### M2. The footer brand is non-control text at 14px that is still tracked (AC-4, bullet 2)
- **Where:** `apps/web/src/components/home/Connect.tsx:33` (`<span className="text-label-md">`)
- **What is wrong:** AC-4 and the new DESIGN.md "Small text" rule say any non-control text at 15px or under is sentence case and untracked. "fierrojota.com // 2026" is plain text, not a control. It reads `--label-md-letter-spacing`, which is now 0.04em.
- **Measured:** In Chromium against the new build, I listed every visible element at 15px or under with a text node and a `letter-spacing` other than `normal`. The only non-control hit is this span: `0.56px@14px`. All the other hits are controls: GitHub link and footer links.
- **Failure scenario:** The page ships breaking the rule this same commit writes into DESIGN.md. The AC-4 e2e test only samples controls and `.connect__status`, so it cannot catch it.
- **Fix:** Give `.connect__footer-brand span` `letter-spacing: normal`, or move it to a class without tracking. Then add `.connect__footer-brand span` to the AC-4 e2e check that expects `[0]`.

## Minor (optional)

### m1. The hero keeps the 24px top margin that used to separate the chip from the headline
- **Where:** `apps/web/src/pages/home.css:81` (`.hero__headline { margin-block: 24px 40px; }`)
- **What is wrong:** With the chip gone, the h1 is the first child of the hero, but its 24px top margin stays. The spec's edge case says "no chip leaves a gap above it".
- **Measured:** h1 top relative to the hero top:
  - 320, 390 and 768px wide: 54px. Every other section's heading sits 30px below its section top.
  - 1440×900: the hero content is no longer vertically centred. It starts 254.5px below the hero top and ends 230.5px above the hero bottom.
- **Fix:** `margin-block: 0 40px`.

### m2. Em dashes remain in the tab title, `og:title`, `llms.txt` and the manifest, against the new DESIGN.md rule
- **Where:**
  - `apps/web/index.html:12` (`<title>`)
  - `apps/web/index.html:17` (`og:title`)
  - `apps/web/public/llms.txt:1,4,8`. Line 4 still carries the old headline: "proceso a todo — al código y a la vida".
  - `apps/web/public/manifest.json:2`
- **What is wrong:** AC-3's list of examples doesn't name these files. But DESIGN.md now says "no em or en dashes in visible copy". `og:title` shows right under the new social card in every LinkedIn, X and Slack preview, which is the surface AC-7 is about. The reviewer memory from 07-brand-alignment requires the forbidden-content grep to cover `index.html` meta, `llms.txt` and `manifest.json`.
- **Fix:** Owner decides. Either replace the dashes with a colon or comma, or record in DESIGN.md that `<title>`, `og:title` and machine-readable files are out of the rule.

### m3. Padding and margin values equal to a spacing token were left as literals (AC-6 vs DD-6)
- **Where:** `apps/web/src/pages/home.css` lines 81, 93, 172, 183, 321, 353, 370 and 376. These are 16px or 24px paddings and margins.
- **What is wrong:** AC-6 says "Padding, margin and gap values equal to an existing spacing token use the token". DD-6 narrowed that to values "used as a gap or gutter", and nothing records why.
- **Fix:** Convert these lines, or say in the review guide that DD-6 narrowed AC-6 and list them there (see M1).

### m4. The Chip CSS still ships in the web bundle
- **Where:** `packages/ui/src/index.ts:6` re-exports Chip, and `Chip.tsx` has a side-effect `import './chip.css'`.
- **Measured:** I built the new tree with `vite build` into the scratch folder. The output CSS still contains `.chip`, `.chip--neutral`, `.chip--success` and `.chip--error`, 542 bytes raw. No element on the page uses them, which the e2e check `.chip` count = 0 confirms.
- **Fix:** Accept and note it in DD-1, which currently says "the web app no longer imports it". Or have consumers import the component CSS directly, so an unused component carries none.

### m5. Comments, Storybook and DESIGN.md drifted from the code
- **Where and what:**
  - `apps/web/src/pages/home.css:195-197`: the reason given for the ≤479px one-column `.builder__stats` is the "mono labels (01_PRACTICE, …)", which no longer exist.
  - `packages/ui/src/components/Typography.stories.tsx:12`: the `label-sm` sample still reads "LABEL_SM — fine metadata", uppercase with an em dash. That contradicts the new DESIGN.md row, "Non-control small text, sentence case".
  - `DESIGN.md:156`: Chip is described as "for live state only (a real `role="status"`)", but `Chip.tsx` renders a bare `<span>` and has no role prop. A future user following DESIGN.md gets no live region.
- **Fix:** Update the comment and the story text. Either give Chip an optional `role` prop or reword the DESIGN.md line, for example: "wrap it in an element with `role="status"`".

### m6. The unit test cannot detect a regression in the comma copy
- **Where:** `apps/web/src/pages/HomePage.test.tsx:75,77,78`
- **What is wrong:** The technical spec's Tests section says "facts read with commas". The test asserts `getByText(es.builder.factSpecialization)`, and similar, using values read from the same JSON the page renders, so it passes for any copy. I ran it against the parent commit's JSON and the builder-facts test passed. Only the e2e test "visible copy has no middle dots…" covers AC-3.
- **Fix:** Assert the literal strings, or `expect(es.builder.factSpecialization).not.toMatch(/[·—–]/u)` and the same for the other fact lines.

## What I verified and how

- **Lint, types and unit tests:** `pnpm -r lint`, `pnpm -r type-check` and `pnpm -r test` all pass. Unit: web 48/48, ui 41/41. e2e: 28/28, which ran as part of `pnpm -r test`. I did not run the Storybook build, because it writes `storybook-static` into the repo. QA reports it passing.
- **New tests fail on the old code:** I extracted da31008 with `git archive` into scratch (node_modules symlinked, `@me/ui` pointing at the old `packages/ui`), built it, and served it on :3003. The new build was served on :3002.
  - `identity-polish.spec.ts` against the old build: **10/10 fail**. Against the new build: 10/10 pass.
  - The new `HomePage.test.tsx` against the old source: the 3 new or changed assertions fail (hero, builder label, card tag). `ProjectCard.test.tsx` only drops the `tag` prop, which is legitimate.
  - The `audit-fixes.spec.ts` edit only removes the chip-width check that DD-1 and the Tests section ask for. The test was not edited just to pass.
- **AC-5 negative margin:** I measured leftGap and rightGap between the heading and the outer cards at 1024, 1100, 1279, 1280, 1328, 1440 and 1920px. Old: 12/12px. New: 0/0.02px.
  - The grid now sits 12px inside the page margin. Document horizontal scroll is 0, and `#featured-systems` has no horizontal or vertical scroll overflow.
  - Card bottoms are unchanged (42px above the section bottom).
  - Below 1024px (768 and 1023), the layout is unchanged.
  - `imageSizes` still over-estimates the rendered width, so images are not undersized.
- **P5:** at 1024×768, 1280×720 and 1440×900, every snap section and card body has 0 internal scroll. As a side effect, the old build had card-body scroll of 37px at 1024×768 and 13px at 1280×720. Removing the tags fixed it.
- **`overflow-x: clip` on html and body:**
  - The sticky header stays at top 0 after scrolling; the window is still the scroller.
  - The nav-click, scroll-snap, reduced-motion smooth-scroll and mobile-panel e2e tests pass.
  - Computed values are clip/visible, so body is not a scroll container.
- **Browser support for `svh` and `overflow: clip`:** Vite 8.1.5's default build target is chrome111, edge111, firefox114, safari16.4 and ios16.4. All of them support `svh` and `overflow: clip`, so I found no fallback gap within the declared baseline. Safari below 16 ignores `clip`, which degrades to the old behaviour.
- **Headline whitespace:** in the new build, `#init h1` textContent equals "EL INGENIERO QUE LE PONE PROCESO A TODO: AL CÓDIGO Y A LA VIDA." exactly. JSX drops the line break after `</span>`. It wraps cleanly at 320px (5 lines; see screenshot at 390px).
- **i18n:**
  - Key parity is 52/52 with no difference between `es` and `en`.
  - `git grep` finds no reference to the removed keys anywhere in apps, packages, docs, Storybook or tests. The only hits are `.specs/_system/landing-page.md`, which gets amended at finish, and the stale comment in m5.
  - English is unreachable in the UI (`lng: 'es'`).
- **Accessibility (P4):**
  - The removed chips were bare `<span>`s with no role, so screen readers lose no state.
  - Card link names are now title plus description, still matching the visible text (WCAG 2.5.3).
  - The heading structure is unchanged.
  - The lowercase status line, `--on-surface-variant` on `--surface-container`, has a contrast of 9.62:1, computed from the tokens.
- **AC-4 tokens:** `--label-md-letter-spacing` is 0.04em and `--label-sm-letter-spacing` is `normal`. Nav links compute to `normal`, and `.btn`, the footer links and the GitHub link to 0.56px at 14px. See M2 for the one exception.
- **AC-7 social card:**
  - The PNG is 1200×630 RGB, 50.1 KB.
  - I re-rendered `card.html` with my own copy of `render.cjs` that writes to scratch. The result is byte-identical to the committed PNG, both fonts load and no request fails. Visually: navy ground, wordmark, headline with the lime underlined phrase, byline, no photo.
  - The meta tags are as specified, and `canonical.test.ts` still passes.
  - Live check: `curl -sI https://fierrojota.com/social-card.png` currently returns **308 → www**. The comment in `canonical.test.ts` says the redirect goes the other way. This predates the commit and the spec already lists it as a risk, but the after-deploy share check should confirm that scrapers follow the redirect.
- **DD-1 to DD-8:** I checked each one line by line against the diff. Nothing is outside scope: no motion, no layout recomposition, alt text untouched, Builder stats copy untouched. The only unlisted copy edit is `en` "&" → "and" (see M1).
- **Secrets:** none in `review-guide.md` or `review/web.md`.

## Resolution (2026-12-12, commit 80bd893)

| Finding | Outcome |
|---|---|
| M1 review guide lists | fixed: full es/en before/after tables and kept spacing literals in `review-guide.md` |
| M2 footer wordmark tracked | fixed: `.connect__footer-brand span { letter-spacing: normal }` + e2e assertion |
| m1 headline top margin | fixed: `margin-block: 0 40px`; hero content now 243px above and below at 1440×900, 30px top on mobile |
| m2 dashes in title, og:title, llms.txt, manifest | owner decision pending |
| m3 16/24px padding and margin literals | fixed: tokens; remaining literals listed in the review guide |
| m4 Chip CSS in the web bundle | not fixed: comes through the `@me/ui` CSS barrel; changing the package's CSS entry is out of scope |
| m5 stale comment, story text, DESIGN.md Chip wording | fixed |
| m6 fact assertions read from the JSON | fixed: literal copy assertions |
