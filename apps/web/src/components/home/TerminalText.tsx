import { useEffect, useRef, useState } from 'react';
import { terminalFrame, type TerminalMode } from '../../lib/terminal-frame';

const DECODE_MS = 1100; // owner review: 600ms read too fast to see the glyphs resolve
const TYPE_MS_PER_CHAR = 40;
const SWAP_MS = 50;

export type TerminalTextProps = {
  text: string;
  /** decode: glyphs resolve left to right; type: characters appear one by one. */
  mode: TerminalMode;
  /** Starts the animation (once). */
  play: boolean;
  /** Before play, show the starting frame instead of the final text. */
  armed?: boolean;
  onDone?: () => void;
};

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Terminal-style text (12-motion-alive AC-4, AC-5). The real text always stays
 * in the DOM and sets the box size (transparent while the effect runs), so the
 * layout never shifts and assistive tech reads it once; the animated string is
 * an aria-hidden overlay on top of it. Reduced motion shows the real text.
 */
export function TerminalText({ text, mode, play, armed = false, onDone }: TerminalTextProps) {
  const [reduce] = useState(prefersReducedMotion);
  const [frame, setFrame] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    if (!play || done) return;
    if (reduce) {
      setDone(true);
      onDoneRef.current?.();
      return;
    }
    const total = mode === 'decode' ? DECODE_MS : [...text].length * TYPE_MS_PER_CHAR;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = now - start;
      if (elapsed >= total) {
        setFrame(null);
        setDone(true);
        onDoneRef.current?.();
        return;
      }
      setFrame(terminalFrame(text, mode, elapsed / total, Math.floor(elapsed / SWAP_MS)));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [play, done, reduce, mode, text]);

  const overlay =
    reduce || done ? null : play ? (frame ?? terminalFrame(text, mode, 0, 0)) : armed ? terminalFrame(text, mode, 0, 0) : null;

  return (
    <span className={`terminal-text terminal-text--${mode}${overlay === null ? '' : ' terminal-text--running'}`}>
      <span className="terminal-text__real">{text}</span>
      {overlay === null ? null : (
        <span className="terminal-text__fx" aria-hidden="true">
          {mode === 'type' ? <span className="terminal-text__typed">{overlay}</span> : overlay}
        </span>
      )}
    </span>
  );
}
