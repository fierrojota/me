# Parallax and glass

**Slug:** 13-parallax-glass
**Branch:** main (trunk-based)
**PR:** none (solo repo, no pull requests)
**Merged:** 2026-12-20 (commits c5756d2, adbdb4f)

## Summary

Inicializar, Builder, Sistemas and Conectar get a scroll parallax backdrop (three colour layers at different speeds; the Builder photo drifts in its frame), done in CSS scroll-driven animation with no JS. Sistemas shows its existing treemap bento as glass cards (blur, translucency, 16px radius, soft shadow) over a lime / blue-grey / light-blue gradient mesh. The owner relaxed the sharp-corner and no-shadow rules for those cards only.

## Acceptance Criteria

| AC | Description | Status |
|----|-------------|--------|
| AC-1 | Decorative backdrop in four sections | ✓ |
| AC-2 | Parallax, still under reduced motion, no JS | ✓ |
| AC-3 | Glass bento over mesh, hover kept, rest of site sharp | ✓ |
| AC-4 | Text 4.5:1 on glass, fallback without backdrop-filter | ✓ |
| AC-5 | P5 fit, no horizontal scroll, CLS 0, phone layout | ✓ |
| AC-6 | DESIGN.md updated | ✓ |
