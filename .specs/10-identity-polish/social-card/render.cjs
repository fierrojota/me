// Renders card.html to apps/web/public/social-card.png with the Playwright
// Chromium installed for e2e. Run from the repo root.
const path = require('path');
const { chromium } = require(path.resolve('apps/e2e/node_modules/@playwright/test'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto('file://' + path.join(__dirname, 'card.html'));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.resolve('apps/web/public/social-card.png') });
  await browser.close();
})();
