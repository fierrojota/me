import { test, expect, type Page } from '@playwright/test';

// 09-audit-fixes — regressions found by the 2026-12-10 site audit.

const MOBILE = { width: 390, height: 844 };

async function clientWidth(page: Page) {
  return page.evaluate(() => document.documentElement.clientWidth);
}

test.describe('page margins (AC-1)', () => {
  const cases = [
    { ...MOBILE, margin: 16 },
    { width: 1024, height: 768, margin: 24 },
    { width: 1280, height: 720, margin: 24 },
  ];

  for (const { width, height, margin } of cases) {
    test(`content keeps ${margin}px side margins at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const viewport = await clientWidth(page);

      const blocks = [
        '.hero h1',
        '.builder > .container-max',
        '.featured-systems__heading',
        '.connect__card',
      ];
      for (const selector of blocks) {
        const box = (await page.locator(selector).boundingBox())!;
        expect(box.x, `${selector} left edge`).toBeGreaterThanOrEqual(margin - 0.5);
        expect(box.x + box.width, `${selector} right edge`).toBeLessThanOrEqual(
          viewport - margin + 0.5,
        );
      }

      const overflows = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflows).toBe(false);
    });
  }

  test('no horizontal scroll at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const overflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflows).toBe(false);
  });
});

test.describe('mobile menu (AC-2, AC-3)', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(MOBILE);
    await page.goto('/');
  });

  test('toggle hit area is at least 44x44', async ({ page }) => {
    const box = (await page.locator('summary.nav__toggle').boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  });

  test('panel spans the viewport, closes on link click and on Escape', async ({ page }) => {
    const toggle = page.locator('summary.nav__toggle');
    const details = page.locator('details.nav__disclosure');
    const panel = page.locator('.nav__collapsible');

    await toggle.click();
    await expect(details).toHaveAttribute('open', '');
    const box = (await panel.boundingBox())!;
    expect(box.x).toBe(0);
    expect(box.width).toBe(await clientWidth(page));

    await page.getByRole('link', { name: '02_SISTEMAS' }).click();
    await expect(details).not.toHaveAttribute('open');
    await expect(page.locator('#featured-systems')).toBeInViewport();

    await toggle.click();
    await expect(details).toHaveAttribute('open', '');
    await page.keyboard.press('Escape');
    await expect(details).not.toHaveAttribute('open');
    await expect(toggle).toBeFocused();
  });
});

test.describe('reduced motion (AC-6)', () => {
  const scrollBehavior = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);

  test('smooth scroll only without a reduced-motion preference', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    expect(await scrollBehavior(page)).toBe('auto');

    await page.emulateMedia({ reducedMotion: 'no-preference' });
    expect(await scrollBehavior(page)).toBe('smooth');
  });
});

test.describe('presentation (AC-7)', () => {
  test('button links have no underline, chips size to content, footer links are 24px targets', async ({
    page,
  }) => {
    await page.goto('/');

    const decorations = await page
      .locator('a.btn')
      .evaluateAll((links) => links.map((link) => getComputedStyle(link).textDecorationLine));
    expect(decorations.length).toBeGreaterThan(0);
    expect(new Set(decorations)).toEqual(new Set(['none']));

    const body = page.locator('.project-card__body').first();
    const chip = (await body.locator('.chip').first().boundingBox())!;
    const bodyBox = (await body.boundingBox())!;
    expect(chip.width).toBeLessThan(bodyBox.width);

    const heights = await page
      .locator('.connect__footer-links a')
      .evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
    expect(heights).toHaveLength(4);
    for (const height of heights) expect(height).toBeGreaterThanOrEqual(24);
  });
});
