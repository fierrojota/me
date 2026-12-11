import { describe, it, expect } from 'vitest';
import indexHtml from '../../index.html?raw';
import sitemap from '../../public/sitemap.xml?raw';
import robots from '../../public/robots.txt?raw';
import llms from '../../public/llms.txt?raw';

// One canonical origin: the apex. `www` redirects to it at the host, so no
// file may name `www.` or `http://` — search engines would see two sites.
const ORIGIN = 'https://fierrojota.com';
const SITE_URL = /https?:\/\/(?:[a-z0-9-]+\.)*fierrojota\.com[^\s"'<>)]*/gi;

describe('canonical origin', () => {
  it.each([
    ['index.html', indexHtml],
    ['sitemap.xml', sitemap],
    ['robots.txt', robots],
    ['llms.txt', llms],
  ])('%s names only the apex origin', (_file, content) => {
    const urls = content.match(SITE_URL) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(url === ORIGIN || url.startsWith(`${ORIGIN}/`), url).toBe(true);
    }
  });
});
