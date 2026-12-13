import { useEffect, useRef } from 'react';

const SIZE = 320;
const HALF = SIZE / 2;
const FOLLOW = 0.18; // share of the remaining distance covered each frame: the glow trails the pointer

/**
 * Lime dots that light up around the mouse (12-motion-alive AC-6). One 320px
 * fixed layer follows the pointer with transform; its background is the page's
 * dot grid, offset by its own position so the lit dots sit exactly on the grid
 * dots below. Only for hover-capable fine pointers without reduced motion.
 */
export function PointerGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current;
    if (!glow) return;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let placed = false;
    let raf = 0;

    const paint = () => {
      x += (targetX - x) * FOLLOW;
      y += (targetY - y) * FOLLOW;
      const settled = Math.abs(targetX - x) < 0.5 && Math.abs(targetY - y) < 0.5;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      const left = x - HALF;
      const top = y - HALF;
      glow.style.transform = `translate3d(${left}px, ${top}px, 0)`;
      glow.style.backgroundPosition = `${-left}px ${-top}px`;
      raf = settled ? 0 : requestAnimationFrame(paint);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!placed) {
        placed = true;
        x = targetX;
        y = targetY;
      }
      glow.dataset.active = '';
      if (!raf) raf = requestAnimationFrame(paint);
    };
    // Leaving the window resets placement, so on the way back in the glow
    // appears where the pointer is instead of sliding over from where it left.
    const onOut = (event: MouseEvent) => {
      if (event.relatedTarget) return;
      delete glow.dataset.active;
      placed = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseout', onOut);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseout', onOut);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div className="pointer-glow" ref={ref} aria-hidden="true" />;
}
