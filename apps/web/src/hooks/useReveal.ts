import { useEffect, useState, type RefObject } from 'react';

export type RevealPhase = 'idle' | 'pending' | 'play';

/**
 * One-shot entrance state for a section (12-motion-alive AC-1).
 *
 * Measured in a passive effect, which runs after HomePage's layout effect has
 * made the instant hash jump, so positions are final. A section on screen at
 * that moment stays 'idle': it is never hidden and never animates. One below
 * the fold goes 'pending' (CSS hides its items; it is off screen, so nothing
 * visibly disappears) and flips to 'play' once its top fifth is on screen.
 */
export function useReveal(ref: RefObject<HTMLElement | null>): RevealPhase {
  const [phase, setPhase] = useState<RevealPhase>('idle');

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const { top, bottom } = section.getBoundingClientRect();
    if (top < window.innerHeight && bottom > 0) return;

    setPhase('pending');
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setPhase('play');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [ref]);

  return phase;
}
