# Functional Spec — 13-parallax-glass

## Goal
Depth while scrolling: Inicializar, Builder, Sistemas and Conectar get a parallax backdrop,
and Sistemas becomes a bento grid of glass cards over a gradient mesh.
Requested by the owner 2026-12-20. Written after the first build, at the owner's request,
so the spec records the decisions taken.

## Decisions (owner)
- DD-A The glass cards may be rounded and cast a soft shadow (relaxes DESIGN.md Shapes and Elevation for Sistemas only).
- DD-B Only the background layers move. Hero text and the Connect card do not: desktop sections are exactly one viewport tall (P5), and a moving block would overflow.
- DD-C The bento is the existing treemap (spec-kit tall on the left, now and j-flow top right, superclean and me bottom right); not replaced.

## Acceptance criteria

### AC-1 Backdrops
**Given** the home page
**Then** Inicializar, Builder, Sistemas and Conectar each carry one decorative backdrop of three colour layers
**And** it is hidden from assistive tech, ignores the pointer and sits behind the content

### AC-2 Parallax
**Given** a section crosses the viewport while scrolling
**Then** its layers drift at different speeds, the first two in opposite directions
**And** the Builder photo drifts inside its frame without showing an edge
**And** with reduced motion, or a browser without `animation-timeline`, everything stays still
**And** no JavaScript runs for it

### AC-3 Glass bento
**Given** the Sistemas section
**Then** the five cards are translucent (alpha below 1), blur what is behind them (16px), have a 16px radius, and their photo follows the corner (10px)
**And** the mesh behind them is lime, blue-grey and light blue, stronger than in the other sections
**And** the bento layout is unchanged: five cards, biggest on the left, none overlapping
**And** hover still lifts a card 4px
**And** nothing else on the site is rounded

### AC-4 Legibility
**Given** the card description text
**Then** it keeps 4.5:1 against the brightest pixel behind it
**And** without `backdrop-filter` the fill rises to 92% alpha

### AC-5 Nothing regresses
**Then** at 1024×768, 1280×720, 1440×900 and 1920×1080 no section grows a scrollbar (P5) while the layers drift
**And** there is no horizontal scroll at 320, 390 and 768px
**And** CLS stays 0 while scrolling through every section
**And** the phone layout keeps five readable, unclipped cards

### AC-6 Design system
**Then** DESIGN.md records the glass exception and the parallax, with the reason
