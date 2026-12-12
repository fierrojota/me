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
