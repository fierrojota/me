import { test, expect, type Page } from '@playwright/test';

// 10-identity-polish: Hallmark polish pass on the landing page.

const HEADLINE = 'EL INGENIERO QUE LE PONE PROCESO A TODO: AL CÓDIGO Y A LA VIDA.';

/** Letter-spacing in em; `normal` counts as 0. */
async function trackingEm(page: Page, selector: string): Promise<number[]> {
  return page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      const style = getComputedStyle(el);
      const spacing = style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing);
      return spacing / parseFloat(style.fontSize);
    }),
  );
}

test.describe('hero, tags and copy (AC-1, AC-2, AC-3)', () => {
  test('hero opens on the headline, with the one lime phrase', async ({ page }) => {
    await page.goto('/');
    const h1 = page.locator('#init h1');
    await expect(h1).toHaveText(HEADLINE);
    await expect(page.locator('.hero__highlight')).toHaveCount(1);
    await expect(page.locator('.hero__highlight')).toHaveText('PROCESO A TODO');
  });

  test('no chip, tag or label anywhere on the page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.chip')).toHaveCount(0);
  });

  test('visible copy has no middle dots, dashes or emoji', async ({ page }) => {
    await page.goto('/');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/[·—–]/);
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});

test.describe('labels (AC-4)', () => {
  test('uppercase controls are tracked 0.04em or less', async ({ page }) => {
    await page.goto('/');
    const values = [
      ...(await trackingEm(page, 'a.btn')),
      ...(await trackingEm(page, '.nav__links a')),
      ...(await trackingEm(page, '.connect__footer-links a')),
      ...(await trackingEm(page, '.featured-systems__github')),
    ];
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) expect(value).toBeLessThanOrEqual(0.0401);
  });

  test('the Connect status is sentence case and untracked', async ({ page }) => {
    await page.goto('/');
    const status = page.locator('.connect__status');
    await expect(status).toHaveText('esperando conexión entrante...');
    expect(await trackingEm(page, '.connect__status')).toEqual([0]);
  });

  test('the footer wordmark line is untracked', async ({ page }) => {
    await page.goto('/');
    expect(await trackingEm(page, '.connect__footer-brand span')).toEqual([0]);
  });
});

test.describe('Featured Systems alignment (AC-5)', () => {
  for (const [width, height] of [
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ] as const) {
    test(`outer cards meet the heading edges at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const edges = await page.evaluate(() => {
        const heading = document.querySelector('.featured-systems__heading')!.getBoundingClientRect();
        const cards = [...document.querySelectorAll('.featured-systems__grid .card')].map((c) =>
          c.getBoundingClientRect(),
        );
        return {
          leftGap: Math.min(...cards.map((c) => c.left)) - heading.left,
          rightGap: heading.right - Math.max(...cards.map((c) => c.right)),
        };
      });
      expect(Math.abs(edges.leftGap)).toBeLessThanOrEqual(1);
      expect(Math.abs(edges.rightGap)).toBeLessThanOrEqual(1);
    });
  }
});

test.describe('layout hygiene (AC-6)', () => {
  test('no horizontal scroll at 1920px and html clips sideways overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    const facts = await page.evaluate(() => ({
      hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      htmlOverflowX: getComputedStyle(document.documentElement).overflowX,
      bodyOverflowX: getComputedStyle(document.body).overflowX,
    }));
    expect(facts).toEqual({ hscroll: 0, htmlOverflowX: 'clip', bodyOverflowX: 'clip' });
  });
});

test.describe('social card (AC-7)', () => {
  test('meta tags point at the 1200x630 card on the apex host, and the file is served', async ({ page, request }) => {
    await page.goto('/');
    const meta = (selector: string) => page.locator(selector).getAttribute('content');
    expect(await meta('meta[property="og:image"]')).toBe('https://fierrojota.com/social-card.png');
    expect(await meta('meta[property="og:image:width"]')).toBe('1200');
    expect(await meta('meta[property="og:image:height"]')).toBe('630');
    expect(await meta('meta[property="og:image:alt"]')).toBeTruthy();
    expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');

    const card = await request.get('/social-card.png');
    expect(card.status()).toBe(200);
    expect(card.headers()['content-type']).toBe('image/png');
    expect((await card.body()).byteLength).toBeLessThan(300 * 1024);
  });
});
