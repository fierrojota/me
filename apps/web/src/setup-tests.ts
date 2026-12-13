import '@testing-library/jest-dom';

// jsdom has no IntersectionObserver; a no-op stand-in lets components observe
// without guards. Tests that need callbacks stub their own (vi.stubGlobal).
class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
globalThis.IntersectionObserver ??= NoopIntersectionObserver as unknown as typeof IntersectionObserver;

// jsdom has no matchMedia either; every query reports no match (no reduced
// motion, no fine pointer). Tests that need a match stub their own.
window.matchMedia ??= ((query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }) as MediaQueryList) as typeof window.matchMedia;
