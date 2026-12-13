import { describe, expect, it } from 'vitest';
import { terminalFrame } from './terminal-frame';

describe('terminalFrame', () => {
  it('decode keeps the resolved prefix, underscores and spaces, and scrambles the rest', () => {
    const f = terminalFrame('AB_CD EF', 'decode', 0.5, 3);
    expect(f).toHaveLength(8);
    expect(f.slice(0, 4)).toBe('AB_C');
    expect(f[2]).toBe('_');
    expect(f[5]).toBe(' ');
    expect(f.slice(6)).not.toBe('EF');
  });

  it('type shows only the typed prefix', () => {
    expect(terminalFrame('abcdef', 'type', 0.5, 0)).toBe('abc');
    expect(terminalFrame('abcdef', 'type', 0, 0)).toBe('');
  });
});
