import type { ReactNode, Ref } from 'react';
import type { RevealPhase } from '../../hooks/useReveal';

export type SectionProps = {
  id?: string;
  className?: string;
  /** Entrance state from useReveal (12-motion-alive); omitted = never animates. */
  reveal?: RevealPhase;
  ref?: Ref<HTMLElement>;
  children: ReactNode;
};

export function Section({ id, className, reveal, ref, children }: SectionProps) {
  return (
    <section id={id} className={`section${className ? ` ${className}` : ''}`} ref={ref} data-reveal={reveal}>
      <div className="container-max">{children}</div>
    </section>
  );
}
