import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router';
import './nav.css';

export type NavProps = {
  brand: ReactNode;
  links: { label: string; to: string }[];
  cta?: ReactNode;
  menuLabel?: string;
  activeTo?: string;
};

export function Nav({ brand, links, cta, menuLabel = 'Menu', activeTo }: NavProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const linksWrapRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });
  // False until the indicator has been placed under a real link once, so that
  // first placement appears in place instead of growing from zero (11-motion
  // AC-7). The transition class is added on the following frame.
  const [ready, setReady] = useState(false);
  // Scheduled once; a ref, not a dependency, so adding the class does not
  // re-run the measuring effect in the same commit.
  const readyScheduled = useRef(false);

  useLayoutEffect(() => {
    // NavLink's own isActive/aria-current always fires "page" for hash-only
    // `to`s against this app's single route (`/`) — set it explicitly here
    // instead, driven by `activeTo`, rather than NavLink's inert matching.
    for (const [to, el] of linkRefs.current) {
      if (to === activeTo) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    }

    const measure = () => {
      const wrap = linksWrapRef.current;
      const activeLink = activeTo ? linkRefs.current.get(activeTo) : undefined;
      if (!wrap || !activeLink) {
        setIndicator({ x: 0, width: 0 });
        return;
      }
      const wrapRect = wrap.getBoundingClientRect();
      const linkRect = activeLink.getBoundingClientRect();
      setIndicator({ x: linkRect.left - wrapRect.left, width: linkRect.width });
      if (!readyScheduled.current) {
        readyScheduled.current = true;
        frame = requestAnimationFrame(() => setReady(true));
      }
    };
    let frame = 0;
    measure();
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', measure);
      if (frame) {
        cancelAnimationFrame(frame);
        readyScheduled.current = false;
      }
    };
  }, [activeTo, links]);

  return (
    <nav className="nav">
      <div className="nav__brand">{brand}</div>
      {/* <details> is interactive content in HTML; the rule's list omits it.
          The listener sits here so Escape bubbling from the toggle, any link
          or the cta slot closes the menu. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <details
        className="nav__disclosure"
        ref={detailsRef}
        // The one keydown handler on this disclosure: <details> has no native
        // Escape-to-close. No focus trap — Tab keeps leaving the menu.
        onKeyDown={(event) => {
          const details = event.currentTarget;
          if (event.key !== 'Escape' || !details.open) return;
          details.open = false;
          details.querySelector('summary')?.focus();
        }}
      >
        {/* No role="button" here: <summary> inside <details> is already a
            disclosure and exposes aria-expanded natively. Overriding the role
            throws that state away — a screen reader would announce "Menu,
            button" with no open/closed state. */}
        <summary className="nav__toggle" aria-label={menuLabel}>
          <span className="nav__toggle-icon" aria-hidden="true" />
        </summary>
        <div className="nav__collapsible">
          <div className="nav__links-wrap" ref={linksWrapRef}>
            <ul className="nav__links">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    className="nav__link"
                    to={link.to}
                    // A link was chosen: close the mobile menu so it stops
                    // covering the section being scrolled to. No-op on
                    // desktop, where the disclosure is never open.
                    onClick={() => {
                      if (detailsRef.current) detailsRef.current.open = false;
                    }}
                    ref={(el) => {
                      if (el) linkRefs.current.set(link.to, el);
                      else linkRefs.current.delete(link.to);
                    }}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <span
              className={ready ? 'nav__indicator nav__indicator--ready' : 'nav__indicator'}
              aria-hidden="true"
              // scaleX off a 1px base rather than animating `width`: width is
              // not a compositable property, so transitioning it forced layout
              // and paint on every frame. Both values now ride one transform.
              style={{ transform: `translateX(${indicator.x}px) scaleX(${indicator.width})` }}
            />
          </div>
          {cta && <div className="nav__cta">{cta}</div>}
        </div>
      </details>
    </nav>
  );
}
