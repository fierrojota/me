import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TerminalText } from './TerminalText';

function stubReducedMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reduce && query.includes('reduce') }));
}

describe('TerminalText (12-motion-alive AC-4, AC-5)', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] }));
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows plain text, with no overlay, when neither armed nor playing', () => {
    stubReducedMotion(false);
    const { container } = render(<h2><TerminalText text="SISTEMAS" mode="decode" play={false} /></h2>);
    expect(container.querySelector('.terminal-text__fx')).toBeNull();
    expect(screen.getByRole('heading', { name: 'SISTEMAS' })).toBeInTheDocument();
  });

  it('keeps the real text readable while armed and running, and ends on it', () => {
    stubReducedMotion(false);
    const onDone = vi.fn();
    const { container, rerender } = render(
      <h2><TerminalText text="SISTEMAS" mode="decode" play={false} armed onDone={onDone} /></h2>,
    );
    const fx = () => container.querySelector('.terminal-text__fx');
    expect(fx()).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { name: 'SISTEMAS' })).toBeInTheDocument();

    rerender(<h2><TerminalText text="SISTEMAS" mode="decode" play armed onDone={onDone} /></h2>);
    act(() => vi.advanceTimersByTime(800));
    expect(fx()).not.toBeNull();
    expect(onDone).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(400));
    expect(fx()).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'SISTEMAS' })).toBeInTheDocument();
  });

  it('types with a cursor and finishes after 40ms per character', () => {
    stubReducedMotion(false);
    const onDone = vi.fn();
    const { container } = render(<p><TerminalText text="abcdefghij" mode="type" play armed onDone={onDone} /></p>);
    act(() => vi.advanceTimersByTime(200));
    expect(container.querySelector('.terminal-text__typed')).not.toBeNull();
    expect(container.querySelector('.terminal-text__fx')?.textContent?.length).toBeLessThan(10);
    act(() => vi.advanceTimersByTime(250));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('skips the effect under reduced motion and still reports done', () => {
    stubReducedMotion(true);
    const onDone = vi.fn();
    const { container } = render(<p><TerminalText text="abc" mode="type" play armed onDone={onDone} /></p>);
    expect(container.querySelector('.terminal-text__fx')).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
