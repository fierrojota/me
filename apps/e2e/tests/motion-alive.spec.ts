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
    await expect(page.locator('#the-builder')).toHaveAttribute('data-reveal', 'pending');
    expect(new Set(await opacities(page, 'the-builder'))).toEqual(new Set(['0']));

    await jumpTo(page, 'the-builder');
    await expect.poll(() => phase(page, 'the-builder')).toBe('play');
    await expect.poll(async () => new Set(await opacities(page, 'the-builder')), { timeout: 2000 }).toEqual(new Set(['1']));
  });

  test('a section on screen at load shows at once and never animates', async ({ page }) => {
    await page.goto('/#connect');
    await expect(page.locator('#the-builder')).toHaveAttribute('data-reveal', 'pending');
    expect(await phase(page, 'connect')).toBe('idle');
    expect(new Set(await opacities(page, 'connect'))).toEqual(new Set(['1']));
    expect(await page.locator('#connect h2').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await expect(page.locator('#the-builder')).toHaveAttribute('data-reveal', 'pending');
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

  for (const [width, height] of [
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ]) {
    test(`at ${width}x${height} no section overflows its fixed height while it arrives`, async ({ page }) => {
      // A rise that pushes content past a fixed-height section would flash its
      // last-resort scrollbar (classic scrollbars) and reflow it: a layout shift.
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const id of ['the-builder', 'featured-systems', 'connect']) {
        await jumpTo(page, id);
        const worst = await page.evaluate(async (target) => {
          const el = document.getElementById(target)!;
          let max = 0;
          const end = performance.now() + 1000;
          while (performance.now() < end) {
            max = Math.max(max, el.scrollHeight - el.clientHeight);
            await new Promise(requestAnimationFrame);
          }
          return max;
        }, id);
        expect(worst, id).toBe(0);
      }
    });
  }

  test('printing before scrolling shows every section and the whole status line', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#the-builder')).toHaveAttribute('data-reveal', 'pending');
    await page.emulateMedia({ media: 'print' });
    for (const id of ['the-builder', 'featured-systems', 'connect']) {
      expect(new Set(await opacities(page, id)), id).toEqual(new Set(['1']));
    }
    const status = page.locator('.connect__status .terminal-text__real');
    expect(await status.evaluate((el) => getComputedStyle(el).color)).not.toBe('rgba(0, 0, 0, 0)');
    expect(await page.locator('.connect__status .terminal-text__fx').evaluate((el) => getComputedStyle(el).display)).toBe('none');
  });

  test('the page does not shift while sections arrive (CLS 0)', async ({ page }) => {
    await page.goto('/');
    // Count only shifts after load: a web font swapping in the header (wider than its Linux
    // fallback) is a load-time shift this feature does not own.
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      (window as unknown as { cls: number }).cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) (window as unknown as { cls: number }).cls += entry.value;
        }
      }).observe({ type: 'layout-shift' });
    });
    for (const id of ['the-builder', 'featured-systems', 'connect']) {
      await jumpTo(page, id);
      await page.waitForTimeout(1000);
    }
    expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBe(0);
  });
});

test.describe('card reveal on phones', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const cardPhases = (page: Page) =>
    page.locator('.project-card-cell').evaluateAll((cells) =>
      cells.map((cell) => ({ phase: cell.getAttribute('data-card'), opacity: getComputedStyle(cell).opacity })),
    );

  test('each card waits for its own row, then rises into view', async ({ page }) => {
    await page.goto('/');
    await jumpTo(page, 'featured-systems');
    // The first row reaches the viewport; the last card, several screens down, waits.
    await expect.poll(async () => (await cardPhases(page))[0]!.phase).toBe('play');
    let phases = await cardPhases(page);
    expect(phases.at(-1)).toEqual({ phase: 'pending', opacity: '0' });

    const last = page.locator('.project-card-cell').last();
    await last.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 200, behavior: 'instant' }));
    await expect.poll(async () => (await cardPhases(page)).at(-1)!.phase).toBe('play');
    const anim = await last.evaluate((el) => {
      const s = getComputedStyle(el);
      return { name: s.animationName, delay: s.animationDelay, duration: s.animationDuration };
    });
    expect(anim).toEqual({ name: 'reveal-rise', delay: '0s', duration: '0.4s' });
    await expect.poll(async () => (await cardPhases(page)).at(-1)!.opacity).toBe('1');

    // Right column trails its row by 60ms.
    expect(await page.locator('.project-card-cell').nth(1).evaluate((el) => getComputedStyle(el).getPropertyValue('--card-delay'))).toBe('60ms');
  });

  test('the section wave does not drive cards on phones', async ({ page }) => {
    await page.goto('/');
    await jumpTo(page, 'featured-systems');
    await expect.poll(() => phase(page, 'featured-systems')).toBe('play');
    const delays = await page.locator('.project-card-cell').evaluateAll((cells) =>
      cells.map((cell) => getComputedStyle(cell).animationDelay),
    );
    expect(delays.every((d) => d === '0s' || d === '0.06s')).toBe(true);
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

  test('leaving mid-lift reverses from where the card is, without a jump', async ({ page }) => {
    await page.goto('/#featured-systems');
    const card = page.locator('.project-card-cell').first().locator('.card');
    const lift = () => card.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
    await page.locator('.project-card-cell').first().hover();
    await page.waitForTimeout(60);
    const before = await lift();
    expect(before).toBeLessThan(0);
    expect(before).toBeGreaterThan(-4);
    await page.mouse.move(5, 5);
    const samples: number[] = [];
    for (let i = 0; i < 12; i++) {
      samples.push(await lift());
      await page.waitForTimeout(20);
    }
    expect(Math.abs(samples[0] - before)).toBeLessThan(1.5);
    for (let i = 1; i < samples.length; i++) expect(samples[i]).toBeGreaterThanOrEqual(samples[i - 1] - 0.01);
    await expect.poll(lift).toBe(0);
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
      if (sample.fx !== null && sample.fx !== final) {
        if (!scrambled) await expect(heading).toMatchAriaSnapshot(`- heading "${final}" [level=2]`);
        scrambled = true;
      }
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
    // Timed inside the page (first typed character to data-seen), so the
    // test runner's own polling and load do not count.
    await page.evaluate(() => {
      const w = window as unknown as { typing: { first?: number; seen?: number } };
      w.typing = {};
      const section = document.getElementById('connect')!;
      new MutationObserver(() => {
        const typed = section.querySelector('.connect__status .terminal-text__fx')?.textContent ?? '';
        if (w.typing.first === undefined && typed.length > 0) w.typing.first = performance.now();
        if (w.typing.seen === undefined && section.hasAttribute('data-seen')) w.typing.seen = performance.now();
      }).observe(section, { subtree: true, childList: true, characterData: true, attributes: true });
    });
    await jumpTo(page, 'connect');
    await expect.poll(async () => (await fx.textContent())?.length ?? 0).toBeGreaterThan(3);
    expect(await page.locator('#connect').getAttribute('data-seen')).toBeNull();
    await expect(page.locator('#connect')).toHaveAttribute('data-seen', '', { timeout: 3000 });
    // ~30 characters at 40ms each: about 1.2s.
    const typing = await page.evaluate(() => (window as unknown as { typing: { first: number; seen: number } }).typing);
    expect(typing.seen - typing.first).toBeLessThan(1300);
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
