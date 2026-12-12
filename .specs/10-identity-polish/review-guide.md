# Review Guide — 10-identity-polish

Manual checks live in `review/web.md`. No `review/e2e.md`: no API/client flow (no backend).

Run locally with `pnpm --filter @me/web dev` (port 3001).

## Changed copy, before and after (AC-3)

Removed keys (both languages): `hero.status`, `builder.sourceImageLabel`, `builder.stat1Label`,
`builder.stat2Label`, `featuredSystems.{now,jFlow,superclean,me}.tag`.

### es (visible)

| Key | Before | After |
|---|---|---|
| hero.headlineSuffix | `— AL CÓDIGO Y A LA VIDA.` | `: AL CÓDIGO Y A LA VIDA.` |
| builder.factSpecialization | `> STACK: React · NestJS · MongoDB · Flutter` | `> STACK: React, NestJS, MongoDB, Flutter` |
| builder.factHuman | `> OFFLINE: Esposo · Papá de dos hijas · Entreno básquetbol 🏀` | `> OFFLINE: Esposo, papá de dos hijas, entreno básquetbol` |
| builder.factPillars | `> PILARES: Ingeniería y carrera · Vida en construcción · Biblioteca` | `> PILARES: Ingeniería y carrera, vida en construcción, biblioteca` |
| featuredSystems.subcopy | `REGISTRO_DE_INGENIERÍA: Productos, herramientas y flujos que diseño y construyo — de principio a fin.` | `REGISTRO_DE_INGENIERÍA: Productos, herramientas y flujos que diseño y construyo de principio a fin.` |
| featuredSystems.jFlow.description | `Framework open source de Spec-Driven Development — un flujo con gates para MongoDB · NestJS · React · Flutter.` | `Framework open source de Spec-Driven Development: un flujo con gates para MongoDB, NestJS, React y Flutter.` |
| featuredSystems.me.description | `Este sitio — fierrojota.com, construido con el mismo proceso spec-driven. React · Vite. Open source.` | `Este sitio, fierrojota.com, construido con el mismo proceso spec-driven. React y Vite. Open source.` |
| connect.status | `ESPERANDO_CONEXIÓN_ENTRANTE...` | `esperando conexión entrante...` |

### en (not shown; kept in step for key parity)

| Key | Before | After |
|---|---|---|
| hero.headlineSuffix | `— INTO CODE AND INTO LIFE.` | `: INTO CODE AND INTO LIFE.` |
| builder.factSpecialization | `> STACK: React · NestJS · MongoDB · Flutter` | `> STACK: React, NestJS, MongoDB, Flutter` |
| builder.factHuman | `> OFFLINE: Husband · Father of two daughters · I play basketball 🏀` | `> OFFLINE: Husband, father of two daughters, I play basketball` |
| builder.factPillars | `> PILLARS: Engineering & career · Life under construction · Library` | `> PILLARS: Engineering and career, life under construction, library` |
| featuredSystems.subcopy | `ENGINEERING_LOG: Products, tools, and workflows I design and ship — end to end.` | `ENGINEERING_LOG: Products, tools, and workflows I design and ship end to end.` |
| featuredSystems.jFlow.description | `Open-source Spec-Driven Development framework — a gate-based workflow across MongoDB · NestJS · React · Flutter.` | `Open-source Spec-Driven Development framework: a gate-based workflow across MongoDB, NestJS, React and Flutter.` |
| featuredSystems.me.description | `This site — fierrojota.com, built with the same spec-driven process. React · Vite. Open source.` | `This site, fierrojota.com, built with the same spec-driven process. React and Vite. Open source.` |
| connect.status | `AWAITING_INCOMING_CONNECTION...` | `awaiting incoming connection...` |

## Spacing values kept as literals (AC-6)

Every 16px and 24px padding, margin and gap in `apps/web/src/pages/home.css` now reads
`--spacing-gutter` / `--spacing-gutter-desktop`. These stay as literals because no token has
their value (the scale only names 4, 16 and 24px):

| Line (approx.) | Rule | Value |
|---|---|---|
| 7 | `padding-block` | 30px |
| 49 | `margin-right` | 8px |
| 82 | `.hero__headline margin-block` | 0 40px |
| 102 | `margin-top` | 64px |
| 116, 118 | `gap`, `padding` | 32px |
| 172, 390 | `gap` | 8px |
| 185, 212 | `margin-bottom` | 32px |
| 316 | `.project-card__body gap` | 12px |
| 354 | `.connect__card padding` | 48px (block) |
| 362 | `.connect__actions margin-top` | 32px |
| 376 | `.connect__footer margin-top` | 48px |
