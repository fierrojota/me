import { test, expect, type Page } from '@playwright/test';

// 11-motion: purposeful CSS-only motion on the landing page.

const style = (page: Page, selector: string, pseudo?: string) =>
  page.locator(selector).first().evaluate(
    (el, p) => {
      const s = getComputedStyle(el, p ?? null);
      return {
        opacity: s.opacity,
        transform: s.transform,
        animationName: s.animationName,
        animationDelay: s.animationDelay,
        animationDuration: s.animationDuration,
        animationIterationCount: s.animationIterationCount,
        transitionProperty: s.transitionProperty,
        transitionDuration: s.transitionDuration,
        backgroundSize: s.backgroundSize,
      };
    },
    pseudo,
  );

const seconds = (value: string) => parseFloat(value) * (value.endsWith('ms') ? 0.001 : 1);

test.describe('hero entrance (AC-2)', () => {
  test('the headline rises without fading; support follows with shrinking gaps; all ends by 850ms', async ({
    page,
  }) => {
    await page.goto('/');
    const h1 = await style(page, '#init h1');
    expect(h1.animationName).toBe('hero-rise');
    expect(h1.opacity).toBe('1');

    const subcopy = await style(page, '.hero__subcopy');
    const ctas = await style(page, '.hero__ctas');
    const underline = await style(page, '.hero__highlight');
    expect(subcopy.animationDelay).toBe('0.1s');
    expect(ctas.animationDelay).toBe('0.18s');
    expect(underline.animationName).toBe('hero-underline');

    const ends = [h1, subcopy, ctas, underline].map(
      (s) => seconds(s.animationDelay) + seconds(s.animationDuration),
    );
    expect(Math.round(Math.max(...ends) * 1000)).toBeLessThanOrEqual(850);
  });

  test('the underline ends fully drawn', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    expect((await style(page, '.hero__highlight')).backgroundSize.startsWith('100%')).toBe(true);
  });

  test('a CTA clicked during the entrance works', async ({ page }) => {
    await page.goto('/');
    expect(
      await page.locator('.hero__ctas').evaluate((el) => el.getAnimations().some((a) => a.playState === 'running')),
    ).toBe(true);
    await page.getByRole('link', { name: 'INICIALIZAR_VER_SISTEMAS' }).click();
    await expect(page.locator('#featured-systems')).toBeInViewport();
  });
});

test.describe('mobile hero (AC-3)', () => {
  for (const [width, height] of [
    [390, 844],
    [412, 823],
  ] as const) {
    test(`at ${width}x${height} the first screen is the hero and the Builder photo starts below it`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const top = await page.locator('.builder__image').evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(height);
      await expect(page.locator('#init h1')).toBeInViewport({ ratio: 1 });
    });
  }
});

test.describe('feedback (AC-4, AC-5)', () => {
  test('buttons shrink to 0.97 while pressed, through a 160ms transform transition', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    const button = page.getByRole('link', { name: 'INICIALIZAR_VER_SISTEMAS' });
    const before = await style(page, '.hero__ctas .btn');
    expect(before.transitionProperty).toBe('transform');
    expect(before.transitionDuration).toBe('0.16s');

    const box = (await button.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(300);
    expect((await style(page, '.hero__ctas .btn')).transform).toBe('matrix(0.97, 0, 0, 0.97, 0, 0)');
    await page.mouse.up();
  });

  test('project card borders ease in over 150ms', async ({ page }) => {
    await page.goto('/');
    // 12-motion-alive adds the 200ms hover lift on the same element.
    const card = await style(page, '.project-card-cell .card');
    expect(card.transitionProperty).toBe('border-color, transform');
    expect(card.transitionDuration).toBe('0.15s, 0.2s');
  });
});

test.describe('mobile menu (AC-6)', () => {
  test('opening runs the panel entry; closing is instant', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.nav__toggle').click();
    expect((await style(page, '.nav__collapsible')).animationName).toBe('nav-panel-in');
    await page.keyboard.press('Escape');
    await expect(page.locator('.nav__collapsible')).toBeHidden({ timeout: 50 });
  });
});

test.describe('nav indicator (AC-7)', () => {
  const countIndicatorRuns = (page: Page) =>
    page.addInitScript(() => {
      (window as unknown as { indicatorRuns: number }).indicatorRuns = 0;
      document.addEventListener('transitionrun', (event) => {
        if ((event.target as Element).classList?.contains('nav__indicator')) {
          (window as unknown as { indicatorRuns: number }).indicatorRuns += 1;
        }
      });
    });
  const indicatorRuns = (page: Page) =>
    page.evaluate(() => (window as unknown as { indicatorRuns: number }).indicatorRuns);

  test('does not animate into place on load', async ({ page }) => {
    await countIndicatorRuns(page);
    await page.goto('/');
    await page.waitForTimeout(1200);
    expect(await indicatorRuns(page)).toBe(0);
  });

  test('loading a section link lands there at once, with the indicator already under it', async ({ page }) => {
    await countIndicatorRuns(page);
    await page.goto('/#connect');
    await page.waitForTimeout(1200);
    await expect(page.locator('#connect')).toBeInViewport({ ratio: 0.5 });
    await expect(page.locator('.nav__link[aria-current="page"]')).toHaveAttribute('href', '/#connect');
    expect(await indicatorRuns(page)).toBe(0);
  });

  test('on phones, Connect is the active link once the page is at its end', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#connect');
    await page.waitForTimeout(500);
    await expect(page.locator('.nav__link[aria-current="page"]')).toHaveAttribute('href', '/#connect');

    await page.goto('/');
    await page.locator('.nav__toggle').click();
    await page.locator('.nav__link[href="/#connect"]').click();
    await expect(page.locator('.nav__link[aria-current="page"]')).toHaveAttribute('href', '/#connect');
  });

  test('a nav click still scrolls smoothly', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    await page.locator('.nav__link[href="/#connect"]').click();
    await page.waitForTimeout(100);
    const midway = await page.evaluate(() => window.scrollY);
    await expect(page.locator('#connect')).toBeInViewport({ ratio: 0.5 });
    const end = await page.evaluate(() => window.scrollY);
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(end);
  });

  test('slides with a 250ms transition once placed', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.nav__indicator')).toHaveClass(/nav__indicator--ready/);
    const indicator = await style(page, '.nav__indicator');
    expect(indicator.transitionProperty).toBe('transform');
    expect(indicator.transitionDuration).toBe('0.25s');
  });
});

test.describe('terminal cursor (AC-8)', () => {
  test('blinks five times once Connect is seen, not before', async ({ page }) => {
    await page.goto('/');
    expect((await style(page, '.connect__status', '::after')).animationName).toBe('none');
    await page.locator('#connect').scrollIntoViewIfNeeded();
    await expect(page.locator('#connect')).toHaveAttribute('data-seen', '');
    const cursor = await style(page, '.connect__status', '::after');
    expect(cursor.animationName).toBe('cursor-blink');
    expect(cursor.animationIterationCount).toBe('5');
  });

  test('is invisible to screen readers: the line reads as its text only', async ({ page }) => {
    await page.goto('/');
    expect((await style(page, '.connect__status', '::after')).animationName).toBe('none');
    const content = await page
      .locator('.connect__status')
      .evaluate((el) => getComputedStyle(el, '::after').content);
    expect(content).toBe('""');
    await expect(page.locator('.connect__status')).toMatchAriaSnapshot('- paragraph: esperando conexión entrante...');
  });
});

test.describe('reduced motion (AC-9)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('nothing moves: no rise, no press scale, no slide; underline drawn; cursor solid', async ({ page }) => {
    await page.goto('/');
    expect((await style(page, '#init h1')).animationName).toBe('none');
    const ctas = await style(page, '.hero__ctas');
    expect(ctas.animationName).toBe('hero-fade');
    expect(ctas.animationDelay).toBe('0s');
    const underline = await style(page, '.hero__highlight');
    expect(underline.animationName).toBe('none');
    expect(underline.backgroundSize.startsWith('100%')).toBe(true);
    expect((await style(page, '.hero__ctas .btn')).transitionDuration).toBe('0s');
    expect((await style(page, '.nav__indicator')).transitionDuration).toBe('0s');

    await page.locator('#connect').scrollIntoViewIfNeeded();
    await expect(page.locator('#connect')).toHaveAttribute('data-seen', '');
    expect((await style(page, '.connect__status', '::after')).animationName).toBe('none');
  });

  test('the mobile menu fades without sliding', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.locator('.nav__toggle').click();
    expect((await style(page, '.nav__collapsible')).animationName).toBe('nav-panel-fade');
  });
});

test.describe('quality (AC-10)', () => {
  test('no stylesheet rule transitions `all`', async ({ page }) => {
    await page.goto('/');
    const offenders = await page.evaluate(() => {
      const found: string[] = [];
      const walk = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) walk((rule as CSSGroupingRule).cssRules);
          const s = (rule as CSSStyleRule).style;
          if (s && /(^|,\s*)all\b/.test(s.transitionProperty)) found.push((rule as CSSStyleRule).selectorText);
        }
      };
      for (const sheet of Array.from(document.styleSheets)) walk(sheet.cssRules);
      return found;
    });
    expect(offenders).toEqual([]);
  });
});
