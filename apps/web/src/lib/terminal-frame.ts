const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/<>';

export type TerminalMode = 'decode' | 'type';

/**
 * One frame of TerminalText's overlay (12-motion-alive AC-4, AC-5).
 * decode: the first `progress` share of characters is resolved, the rest are
 * glyphs (underscores and spaces stay put so the word shape holds); type: only
 * the typed prefix. `tick` picks the glyphs, so a frame is reproducible.
 */
export function terminalFrame(text: string, mode: TerminalMode, progress: number, tick: number) {
  const chars = [...text];
  const resolved = Math.floor(progress * chars.length);
  if (mode === 'type') return chars.slice(0, resolved).join('');
  return chars
    .map((ch, i) =>
      i < resolved || ch === ' ' || ch === '_' ? ch : GLYPHS[(i * 7 + tick * 13) % GLYPHS.length],
    )
    .join('');
}
