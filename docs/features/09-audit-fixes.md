# Audit fixes

> The site reads cleanly on every screen, its phone menu behaves as expected, and it respects visitors who turn off motion.

**Added:** 2026-12-11
**Slug:** 09-audit-fixes

---

## What it does

A review of the live site found problems that automatic scores miss. Text and cards touched the edge of the screen on some laptops and phones, the phone menu was a small target that stayed open after choosing a section, and the page scrolled with animation even for people who asked their device for less motion. These are fixed, along with a few inconsistent buttons and links, and a server setting that could keep a broken file cached in visitors' browsers for a year.

## Who it's for

Everyone who visits the site, on phone, tablet or laptop, and especially people who navigate with a keyboard or have reduced motion turned on.

## Capabilities

- **Breathing room**: content keeps a clear margin from the screen edge at every size, and wide screens keep it centered.
- **Easy menu button**: on phones the menu button is large enough to hit with a thumb.
- **Menu that gets out of the way**: the phone menu covers the full width, closes when you pick a section, and closes with the Escape key.
- **Fewer broken loads after an update**: if your browser asks for a file from an older version of the site, it gets a clear "not found" instead of a wrong page that stays cached.
- **Motion on your terms**: if your device asks for reduced motion, the page jumps to sections instead of gliding.
- **Consistent details**: buttons no longer show a text underline, tags fit their text, and footer links are easier to tap and open in a new tab.

## Related

- Technical architecture: [docs/architecture/09-audit-fixes.md](../architecture/09-audit-fixes.md)
- Internal spec: `.specs/09-audit-fixes/functional-spec.md`
