# Motion alive

> The site reacts as you move through it, like a terminal waking up.

**Added:** 2026-12-12
**Slug:** 12-motion-alive

---

## What it does

Each section arrives the first time you scroll to it: its title decodes from scrambled terminal characters into the real words, and the text and content rise into place right after. Project cards come in from biggest to smallest, and with a mouse they lift slightly while their picture zooms in. In the contact section the status line types itself before its cursor starts blinking. On a computer, the dotted background glows lime around your mouse.

## Who it's for

Every visitor. Screen readers hear each title once, already complete. People who turn on "reduce motion" get gentle fades and nothing else. On phones there is no glow or card lift, since there is no mouse.

## Capabilities

- **Sections that arrive**: each one plays once per visit and never hides what is already on screen.
- **Cards that respond**: a wave on arrival, a lift and zoom under the mouse.
- **Terminal voice**: titles decode and the status line types, matching the site's identity.
- **A background that follows you**: the dot grid lights up around the mouse.

## Related

- Technical architecture: [docs/architecture/12-motion-alive.md](../architecture/12-motion-alive.md)
- Internal spec: `.specs/12-motion-alive/functional-spec.md`
