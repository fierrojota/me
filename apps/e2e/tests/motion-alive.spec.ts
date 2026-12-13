import { test, expect, type Page } from '@playwright/test';

// 12-motion-alive: section reveals, card wave and hover, terminal text, pointer glow.

const phase = (page: Page, id: string) => page.locator(`#${id}`).getAttribute('data-reveal');

const opacities = (page: Page, id: string) =>
  page.locator(`#${id} .reveal`).evaluateAll((els) => els.map((el) => getComputedStyle(el).opacity));

const jumpTo = (page: Page, id: string) =>
  page.evaluate((target) => {
    const el = document.getElementById(target)!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'instant' });
  }, id);

test.describe('sections arrive once (AC-1)', () => {
  test('a section below the fold waits hidden, then plays and ends fully visible', async ({ page }) => {
    await page.goto('/');
    expect(await phase(page, 'the-builder')).toBe('pending');
    expect(new Set(await opacities(page, 'the-builder'))).toEqual(new Set(['0']));

    await jumpTo(page, 'the-builder');
    await expect.poll(() => phase(page, 'the-builder')).toBe('play');
    await expect.poll(async () => new Set(await opacities(page, 'the-builder')), { timeout: 2000 }).toEqual(new Set(['1']));
  });

  test('a section on screen at load shows at once and never animates', async ({ page }) => {
    await page.goto('/#connect');
    expect(await phase(page, 'connect')).toBe('idle');
    expect(new Set(await opacities(page, 'connect'))).toEqual(new Set(['1']));
    expect(await page.locator('#connect h2').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    expect(await phase(page, 'the-builder')).toBe('pending');
  });

  test('scrolling fast to the bottom leaves every section fully visible', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(640, 400);
    for (let i = 0; i < 30; i++) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(1200);
    for (const id of ['the-builder', 'featured-systems', 'connect']) {
      expect(await phase(page, id), id).not.toBe('pending');
      expect(new Set(await opacities(page, id)), id).toEqual(new Set(['1']));
    }
  });

  test('the page does not shift while sections arrive (CLS 0)', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => {
      (window as unknown as { cls: number }).cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const id of ['the-builder', 'featured-systems', 'connect']) {
      await jumpTo(page, id);
      await page.waitForTimeout(1000);
    }
    expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBe(0);
  });
});

test.describe('card wave (AC-2)', () => {
  test('cards enter biggest first with shrinking gaps, all done by 900ms', async ({ page }) => {
    await page.goto('/');
    await jumpTo(page, 'featured-systems');
    await expect.poll(() => phase(page, 'featured-systems')).toBe('play');
    const timing = await page.locator('.project-card-cell').evaluateAll((cells) =>
      cells.map((cell) => {
        const s = getComputedStyle(cell);
        return {
          title: cell.querySelector('h3')!.textContent,
          delay: parseFloat(s.animationDelay),
          duration: parseFloat(s.animationDuration),
        };
      }),
    );
    const byTitle = Object.fromEntries(timing.map((t) => [t.title, t]));
    expect(['SPEC-KIT-FINANZAS', 'NOW', 'J-FLOW', 'SUPERCLEAN', 'ME'].map((t) => byTitle[t].delay)).toEqual([
      0.2, 0.29, 0.36, 0.42, 0.47,
    ]);
    for (const t of timing) expect(t.delay + t.duration).toBeLessThanOrEqual(0.9);
  });
});

test.describe('card hover (AC-3)', () => {
  test('the card lifts 4px and its image zooms to 1.04 inside its frame', async ({ page }) => {
    await page.goto('/#featured-systems');
    const cell = page.locator('.project-card-cell').first();
    await cell.hover();
    await expect
      .poll(() => cell.locator('.card').evaluate((el) => getComputedStyle(el).transform))
      .toBe('matrix(1, 0, 0, 1, 0, -4)');
    await expect
      .poll(() => cell.locator('.project-card__image').evaluate((el) => getComputedStyle(el).transform))
      .toBe('matrix(1.04, 0, 0, 1.04, 0, 0)');
    expect(await cell.locator('.project-card__media').evaluate((el) => getComputedStyle(el).overflow)).toBe('clip');
  });

  test('touch devices get no lift or zoom', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/#featured-systems');
    const transition = await page
      .locator('.project-card-cell .card')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionProperty);
    expect(transition).not.toContain('transform');
    await context.close();
  });
});

test.describe('terminal text (AC-4, AC-5)', () => {
  test('headings decode without changing size, and read as their final text', async ({ page }) => {
    await page.goto('/');
    const heading = page.locator('#featured-systems h2');
    const final = await heading.locator('.terminal-text__real').textContent();
    await jumpTo(page, 'featured-systems');
    await expect.poll(() => phase(page, 'featured-systems')).toBe('play');
    const heights = new Set<number>();
    let scrambled = false;
    for (let i = 0; i < 6; i++) {
      const sample = await heading.evaluate((el) => ({
        h: Math.round(el.getBoundingClientRect().height),
        fx: el.querySelector('.terminal-text__fx')?.textContent ?? null,
      }));
      heights.add(sample.h);
      if (sample.fx !== null && sample.fx !== final) scrambled = true;
      await page.waitForTimeout(60);
    }
    expect(scrambled).toBe(true);
    expect(heights.size).toBe(1);
    await expect(heading.locator('.terminal-text__fx')).toHaveCount(0, { timeout: 1500 });
    await expect(page.getByRole('heading', { name: final!, exact: true })).toBeVisible();
    await expect(page.locator('#init h1 .terminal-text')).toHaveCount(0);
  });

  test('the status line types itself, then the cursor blinks', async ({ page }) => {
    await page.goto('/');
    const fx = page.locator('.connect__status .terminal-text__fx');
    await jumpTo(page, 'connect');
    await expect.poll(async () => (await fx.textContent())?.length ?? 0).toBeGreaterThan(3);
    expect(await page.locator('#connect').getAttribute('data-seen')).toBeNull();
    await expect(page.locator('#connect')).toHaveAttribute('data-seen', '', { timeout: 3000 });
    await expect(fx).toHaveCount(0);
    await expect(page.locator('.connect__status')).toMatchAriaSnapshot('- paragraph: esperando conexión entrante...');
  });
});

test.describe('pointer glow (AC-6)', () => {
  test('lights up around the mouse and fades when it leaves the window', async ({ page }) => {
    await page.goto('/');
    const glow = page.locator('.pointer-glow');
    expect(await glow.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await page.mouse.move(400, 300);
    await page.mouse.move(600, 400, { steps: 5 });
    await expect.poll(() => glow.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
    await expect.poll(() => glow.evaluate((el) => el.style.transform), { timeout: 2000 }).toBe('translate3d(440px, 240px, 0px)');
    await page.evaluate(() => document.dispatchEvent(new MouseEvent('mouseout', { relatedTarget: null })));
    await expect.poll(() => glow.evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
  });

  test('touch devices keep the plain grid', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto('/');
    await page.touchscreen.tap(200, 400);
    await page.waitForTimeout(300);
    expect(await page.locator('.pointer-glow').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');
    await context.close();
  });
});

test.describe('reduced motion (AC-7)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  });

  test('sections fade without rising, text shows whole, no lift, zoom or glow', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(400, 300);
    await page.mouse.move(600, 400, { steps: 5 });
    await page.waitForTimeout(300);
    expect(await page.locator('.pointer-glow').evaluate((el) => getComputedStyle(el).opacity)).toBe('0');

    await jumpTo(page, 'featured-systems');
    await expect.poll(() => phase(page, 'featured-systems')).toBe('play');
    const names = await page
      .locator('#featured-systems .reveal')
      .evaluateAll((els) => [...new Set(els.map((el) => getComputedStyle(el).animationName))]);
    expect(names).toEqual(['reveal-fade']);
    await expect(page.locator('#featured-systems .terminal-text__fx')).toHaveCount(0);

    const cell = page.locator('.project-card-cell').first();
    await cell.hover();
    await page.waitForTimeout(450);
    expect(await cell.locator('.card').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
    expect(await cell.locator('.project-card__image').evaluate((el) => getComputedStyle(el).transform)).toBe('none');

    await jumpTo(page, 'connect');
    await expect(page.locator('#connect')).toHaveAttribute('data-seen', '');
    await expect(page.locator('.connect__status .terminal-text__fx')).toHaveCount(0);
  });
});
