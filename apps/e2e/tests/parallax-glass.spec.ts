import { test, expect, type Page } from '@playwright/test';

// 13-parallax-glass: scroll parallax behind four sections, glass bento in Sistemas.

const SECTIONS = ['init', 'the-builder', 'featured-systems', 'connect'] as const;

const scrollTo = (page: Page, y: number) =>
  page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

const sectionTop = (page: Page, id: string) =>
  page.evaluate((target) => document.getElementById(target)!.getBoundingClientRect().top + window.scrollY, id);

/** translateY of each backdrop layer of a section, from its computed matrix. */
const layerShifts = (page: Page, id: string) =>
  page.locator(`#${id} .backdrop__layer`).evaluateAll((els) =>
    els.map((el) => {
      const t = getComputedStyle(el).transform;
      return t === 'none' ? 0 : new DOMMatrixReadOnly(t).m42;
    }),
  );

test.describe('backdrops (AC-1)', () => {
  for (const id of SECTIONS) {
    test(`#${id} has three decorative layers that never take the pointer`, async ({ page }) => {
      await page.goto('/');
      const backdrop = page.locator(`#${id} > .backdrop`);
      await expect(backdrop).toHaveAttribute('aria-hidden', 'true');
      await expect(backdrop.locator('.backdrop__layer')).toHaveCount(3);
      expect(await backdrop.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
      // Behind the content, above the section's own background.
      expect(await backdrop.evaluate((el) => getComputedStyle(el).zIndex)).toBe('-1');
    });
  }

  test('a link inside a section is still clickable through the layers', async ({ page }) => {
    await page.goto('/#featured-systems');
    const card = page.locator('.project-card-cell').first();
    const box = (await card.boundingBox())!;
    const topmost = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.className,
      [box.x + box.width / 2, box.y + 60],
    );
    expect(topmost).toContain('project-card-cell');
  });
});

test.describe('parallax (AC-2)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const id of SECTIONS) {
    test(`#${id} layers move with scroll, and not all at the same speed`, async ({ page }) => {
      await page.goto('/');
      const top = await sectionTop(page, id);
      await scrollTo(page, Math.max(0, top - 500));
      await page.waitForTimeout(300);
      const before = await layerShifts(page, id);
      await scrollTo(page, top + 300);
      await page.waitForTimeout(300);
      const after = await layerShifts(page, id);

      const moved = before.map((b, i) => Math.abs(after[i] - b));
      expect(Math.max(...moved), `${id} moved ${moved}`).toBeGreaterThan(20);
      // Layer 1 and 2 drift in opposite directions: that difference is the parallax.
      expect(Math.sign(after[0] - before[0])).not.toBe(Math.sign(after[1] - before[1]));
    });
  }

  test('the Builder photo drifts inside its frame without showing an edge', async ({ page }) => {
    await page.goto('/#the-builder');
    const read = () =>
      page.locator('.builder__image').evaluate((el) => {
        const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        return { scale: m.a, y: m.m42, h: el.getBoundingClientRect().height / m.a };
      });
    const top = await sectionTop(page, 'the-builder');
    await scrollTo(page, top - 400);
    await page.waitForTimeout(300);
    const a = await read();
    await scrollTo(page, top + 300);
    await page.waitForTimeout(300);
    const b = await read();
    expect(a.y).not.toBeCloseTo(b.y, 0);
    for (const s of [a, b]) {
      expect(s.scale).toBeCloseTo(1.14, 2);
      // Half the extra height is the slack each side can give before an edge shows.
      expect(Math.abs(s.y)).toBeLessThanOrEqual((s.h * (s.scale - 1)) / 2 + 0.5);
    }
  });

  test('reduced motion: layers and photo stay still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    for (const selector of ['.backdrop__layer', '.builder__image']) {
      const names = await page.locator(selector).evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
      expect(new Set(names), selector).toEqual(new Set(['none']));
    }
  });

  test('JS is not involved: no scroll listener drives the layers', async ({ page }) => {
    await page.goto('/');
    const driven = await page.locator('.backdrop__layer').first().evaluate((el) => getComputedStyle(el).animationTimeline);
    expect(driven).toBe('--section');
  });
});

test.describe('glass bento (AC-3, AC-4)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('cards are translucent, blurred and rounded; the photo follows the corner', async ({ page }) => {
    await page.goto('/#featured-systems');
    const cards = page.locator('.featured-systems__grid .card');
    await expect(cards).toHaveCount(5);
    const styles = await cards.evaluateAll((els) =>
      els.map((el) => {
        const cs = getComputedStyle(el);
        const media = el.querySelector('.project-card__media');
        return {
          blur: cs.backdropFilter,
          bg: cs.backgroundColor,
          radius: cs.borderTopLeftRadius,
          mediaRadius: media ? getComputedStyle(media).borderTopLeftRadius : '10px',
        };
      }),
    );
    for (const s of styles) {
      expect(s.blur).toContain('blur(16px)');
      expect(s.bg).toMatch(/\/ 0?\.\d+\)|, 0?\.\d+\)/); // an alpha below 1
      expect(s.radius).toBe('16px');
      expect(s.mediaRadius).toBe('10px');
    }
  });

  test('the rest of the site stays sharp: no radius on buttons or stat cards', async ({ page }) => {
    await page.goto('/');
    const radii = await page.evaluate(() =>
      [...document.querySelectorAll('.btn, .builder__stats .card, .connect__card')].map(
        (el) => getComputedStyle(el).borderTopLeftRadius,
      ),
    );
    expect(radii.length).toBeGreaterThan(3);
    expect(new Set(radii)).toEqual(new Set(['0px']));
  });

  test('the bento keeps its shape: five cards, biggest on the left, none overlapping', async ({ page }) => {
    await page.goto('/#featured-systems');
    const boxes = await page.locator('.project-card-cell').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }),
    );
    expect(boxes).toHaveLength(5);
    const biggest = boxes.reduce((a, b) => (a.w * a.h > b.w * b.h ? a : b));
    expect(biggest.x).toBeLessThan(120);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlap = a.x + 1 < b.x + b.w && b.x + 1 < a.x + a.w && a.y + 1 < b.y + b.h && b.y + 1 < a.y + a.h;
        expect(overlap, `cards ${i} and ${j}`).toBe(false);
      }
    }
  });

  test('card text keeps 4.5:1 over the brightest pixel of the glass (AC-4)', async ({ page }) => {
    await page.goto('/#featured-systems');
    await page.waitForTimeout(2000); // reveal settled
    // Hide the glyphs so the screenshot holds only what is behind the text.
    await page.addStyleTag({ content: '.featured-systems__grid * { color: transparent !important; }' });
    const results = await page.locator('.featured-systems__grid .card__body p').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }),
    );
    expect(results).toHaveLength(5);
    const lum = (r: number, g: number, b: number) => {
      const f = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    // on-surface-variant, the card body text colour (tokens.css).
    const textL = lum(0xc3, 0xc9, 0xb2);
    for (const clip of results) {
      const png = await page.screenshot({ clip: { x: clip.x, y: clip.y, width: clip.w, height: clip.h } });
      const brightest = await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, img.width, img.height);
        let best = [0, 0, 0];
        let bestSum = -1;
        for (let i = 0; i < data.length; i += 4) {
          const sum = data[i] + data[i + 1] + data[i + 2];
          if (sum > bestSum) {
            bestSum = sum;
            best = [data[i], data[i + 1], data[i + 2]];
          }
        }
        return best;
      }, png.toString('base64'));
      const bgL = lum(brightest[0], brightest[1], brightest[2]);
      const ratio = (textL + 0.05) / (bgL + 0.05);
      expect(ratio, `rgb(${brightest}) ratio ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test('hover still lifts the glass card 4px', async ({ page }) => {
    await page.goto('/#featured-systems');
    await page.waitForTimeout(2000);
    const cell = page.locator('.project-card-cell').nth(1);
    await cell.hover();
    await page.waitForTimeout(400);
    const y = await cell.locator('.card').evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m42);
    expect(y).toBe(-4);
  });
});

test.describe('nothing breaks (AC-5)', () => {
  for (const [width, height] of [
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    test(`at ${width}x${height} no section grows a scrollbar while the layers drift`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const id of SECTIONS) {
        const top = await sectionTop(page, id);
        const worst = await page.evaluate(
          async ([target, from]) => {
            const el = document.getElementById(target as string)!;
            let max = 0;
            for (let i = 0; i <= 20; i++) {
              window.scrollTo({ top: (from as number) - 300 + i * 30, behavior: 'instant' });
              await new Promise(requestAnimationFrame);
              max = Math.max(max, el.scrollHeight - el.clientHeight);
            }
            return max;
          },
          [id, top],
        );
        expect(worst, id).toBe(0);
      }
    });
  }

  for (const width of [320, 390, 768]) {
    test(`no horizontal scroll at ${width}px after scrolling the whole page`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise(requestAnimationFrame);
        }
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    });
  }

  test('CLS stays 0 while scrolling through every section', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
          if (!entry.hadRecentInput) (window as unknown as { __cls: number }).__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto('/');
    await page.waitForTimeout(1200);
    for (const id of SECTIONS) {
      await page.evaluate((target) => document.getElementById(target)!.scrollIntoView({ behavior: 'instant' }), id);
      await page.waitForTimeout(1300);
    }
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBe(0);
  });

  test('the glass is usable on a phone: five cards, text not clipped', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/#featured-systems');
    const cards = page.locator('.featured-systems__grid .card');
    await expect(cards).toHaveCount(5);
    const clipped = await page
      .locator('.featured-systems__grid .card__body')
      .evaluateAll((els) => els.filter((el) => el.scrollHeight > el.clientHeight + 1).length);
    expect(clipped).toBe(0);
  });
});
