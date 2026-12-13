import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useReveal } from './useReveal';

function sectionAt(top: number, height = 600) {
  const el = document.createElement('section');
  el.getBoundingClientRect = () => ({ top, bottom: top + height }) as DOMRect;
  return { current: el };
}

function stubObserver() {
  const state = {
    notify: (() => {}) as (entries: Partial<IntersectionObserverEntry>[]) => void,
    options: undefined as IntersectionObserverInit | undefined,
    observed: [] as Element[],
    disconnect: vi.fn(),
  };
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: typeof state.notify, init?: IntersectionObserverInit) {
        state.notify = cb;
        state.options = init;
      }
      observe(el: Element) {
        state.observed.push(el);
      }
      disconnect = state.disconnect;
    },
  );
  return state;
}

describe('useReveal (12-motion-alive AC-1)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('stays idle, and observes nothing, for a section already on screen', () => {
    const io = stubObserver();
    const { result } = renderHook(() => useReveal(sectionAt(100)));
    expect(result.current).toBe('idle');
    expect(io.observed).toEqual([]);
  });

  it('goes pending below the fold and plays once its top fifth is on screen', () => {
    const io = stubObserver();
    const ref = sectionAt(window.innerHeight + 200);
    const { result } = renderHook(() => useReveal(ref));
    expect(result.current).toBe('pending');
    expect(io.observed).toEqual([ref.current]);
    expect(io.options?.rootMargin).toBe('0px 0px -20% 0px');

    act(() => io.notify([{ isIntersecting: false }]));
    expect(result.current).toBe('pending');
    act(() => io.notify([{ isIntersecting: true }]));
    expect(result.current).toBe('play');
    expect(io.disconnect).toHaveBeenCalled();
  });

  it('treats a section above the viewport as not on screen', () => {
    stubObserver();
    const { result } = renderHook(() => useReveal(sectionAt(-2000)));
    expect(result.current).toBe('pending');
  });
});
