import type { ReactNode, Ref } from 'react';
import type { RevealPhase } from '../../hooks/useReveal';
import { Backdrop } from './Backdrop';

export type SectionProps = {
  id?: string;
  className?: string;
  /** Entrance state from useReveal (12-motion-alive); omitted = never animates. */
  reveal?: RevealPhase;
  /** Draws the parallax colour layers behind the content. */
  backdrop?: boolean;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
};

export function Section({ id, className, reveal, backdrop, ref, children }: SectionProps) {
  return (
    <section id={id} className={`section${className ? ` ${className}` : ''}`} ref={ref} data-reveal={reveal}>
      {backdrop && <Backdrop />}
      <div className="container-max">{children}</div>
    </section>
  );
}
