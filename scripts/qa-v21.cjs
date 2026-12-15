const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const base = process.env.QA_URL || 'http://127.0.0.1:5173';
const stateKey = 'dimas-os:v2:state';
const viewportSizes = [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 360, height: 800 }];
const screenshotDir = path.join(__dirname, '../docs/screenshots/v21');
fs.mkdirSync(screenshotDir, { recursive: true });
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

async function open(page, name) {
  await page.locator('.start-button').click();
  await page.getByRole('navigation', { name: 'Start menu' }).getByRole('button', { name, exact: true }).click();
  await page.locator('.os-window.active .window-body').waitFor();
}
async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Document horizontal overflow');
  const overflow = await page.locator('.os-window.active .window-body,.os-window.active .explorer-main').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 2).map(node => node.className));
  assert.deepEqual(overflow, [], 'Active window content overflow');
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const pdf = fs.readFileSync(path.join(__dirname, '../public/assets/documents/CV-Dimas-Abdus-Syukur.pdf'));
    const servedPdf = await (await browser.newContext()).request.get(base + '/assets/documents/CV-Dimas-Abdus-Syukur.pdf');
    assert.equal(servedPdf.status(), 200);
    assert.match(servedPdf.headers()['content-type'], /application\/pdf/);
    assert.equal(hash(await servedPdf.body()), hash(pdf));
    for (const viewport of viewportSizes) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      await page.getByRole('button', { name: 'Skip intro' }).click();
      await page.waitForFunction(() => [...document.images].filter(image => image.getBoundingClientRect().height > 0).every(image => image.complete && image.naturalWidth > 0));
      assert.equal(await page.locator('html').getAttribute('lang'), 'en');
      assert.match(await page.title(), /Interactive Portfolio/);
      assert.match(await page.locator('.tray-battery').innerText(), /Battery (\d+%|unavailable)/);
      const enDate = await page.locator('.system-tray time').evaluate(node => new Date(node.dateTime).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }));
      assert.ok((await page.locator('.tray-date').innerText()).includes(enDate));
      if (viewport.width <= 700) {
        assert.ok(await page.locator('.tray-battery-compact').isVisible());
        assert.ok(await page.locator('.tray-date-compact').isVisible());
        assert.ok(await page.locator('.system-tray time').isVisible());
      }
      await page.screenshot({ path: path.join(screenshotDir, `desktop-en-${viewport.width}.png`) });
      await open(page, 'My Projects');
      assert.equal(await page.locator('.folder-column button').count(), 5);
      assert.equal(await page.locator('.project-file').count(), 11);
      assert.equal(await page.getByRole('button', { name: /Struktiva|Finger Vein Attendance/ }).count(), 0);
      await page.locator('.project-file').filter({ hasText: 'Nutriva' }).click();
      await page.getByRole('heading', { name: 'Nutriva', exact: true }).waitFor();
      assert.equal(await page.getByRole('link', { name: /Live Website/ }).getAttribute('href'), 'https://nutriva-id.netlify.app/');
      await page.locator('.project-shot img').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const img = document.querySelector('.project-shot img');
        return img && img.complete && img.naturalWidth > 0;
      }, null, { timeout: 15000 });
      assert.ok(await page.locator('.project-shot img').evaluate(img => img.complete && img.naturalWidth > 0));
      await page.getByRole('button', { name: /Enlarge Nutriva/ }).click();
      await page.locator('dialog.project-lightbox[open]').waitFor();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('dialog.project-lightbox[open]').count(), 0);
      await noOverflow(page);
      await open(page, 'Recruiter Mode');
      await page.locator('.featured-projects article').first().waitFor();
      assert.equal(await page.locator('.featured-projects article').count(), 11);
      assert.equal(await page.locator('.recruiter-intro img').getAttribute('src'), '/assets/profile/dimas-abdus-syukur.webp');
      await open(page, 'Journey');
      assert.ok(await page.getByText('Ikatan Mahasiswa Bawean Surabaya', { exact: false }).count());
      assert.equal(await page.locator('.os-window.active .timeline button').count(), 0);
      await noOverflow(page);
      await open(page, 'Skills');
      await page.getByRole('heading', { name: 'AI-Assisted Development & Productivity' }).waitFor();
      await open(page, 'Settings');
      const before = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), stateKey);
      await page.getByRole('button', { name: 'Bahasa Indonesia' }).click();
      assert.equal(await page.locator('html').getAttribute('lang'), 'id');
      const idDate = await page.locator('.system-tray time').evaluate(node => new Date(node.dateTime).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }));
      assert.ok((await page.locator('.tray-date').innerText()).includes(idDate));
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).preferences.language, stateKey), 'id');
      const after = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), stateKey);
      assert.deepEqual(after.events, before.events);
      assert.deepEqual(after.highScores, before.highScores);
      assert.equal(after.preferences.theme, before.preferences.theme);
      await page.locator('.os-window.active').getByRole('heading', { name: 'Ruangmu, suasanamu.' }).waitFor();
      await page.screenshot({ path: path.join(screenshotDir, `desktop-id-${viewport.width}.png`) });
      await page.reload();
      await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
      assert.equal(await page.locator('html').getAttribute('lang'), 'id');
      await page.waitForFunction(() => [...document.images].filter(image => image.getBoundingClientRect().height > 0).every(image => image.complete && image.naturalWidth > 0));
      await page.screenshot({ path: path.join(screenshotDir, `home-id-${viewport.width}.png`) });
      await page.locator('.tray-language').click();
      assert.equal(await page.locator('html').getAttribute('lang'), 'en');
      await page.keyboard.press('Alt+Shift+L');
      assert.equal(await page.locator('html').getAttribute('lang'), 'id');
      assert.deepEqual(errors, []);
      console.log(`PASS v2.1 EN/ID projects, preview, recruiter, journey, settings, persistence, overflow: ${viewport.width}x${viewport.height}`);
      await context.close();
    }
    const legacy = await browser.newPage();
    await legacy.addInitScript(key => localStorage.setItem(key, JSON.stringify({ version: 2, preferences: { theme: 'night' }, events: { 'project:viewed': ['finger-vein', 'struktiva', 'ecohome'] }, achievements: ['ach-proyek'], highScores: { snake: 9 } })), stateKey);
    await legacy.goto(base);
    await legacy.getByRole('button', { name: 'Skip intro' }).click();
    assert.equal(await legacy.locator('html').getAttribute('lang'), 'en');
    const migrated = await legacy.evaluate(key => JSON.parse(localStorage.getItem(key)), stateKey);
    assert.equal(migrated.preferences.theme, 'night');
    assert.equal(migrated.highScores.snake, 9);
    assert.ok(migrated.achievements.includes('ach-proyek'));
    await legacy.close();
    for (const mode of ['supported', 'rejected', 'unsupported']) {
      const page = await browser.newPage();
      await page.addInitScript(mode => {
        if (mode === 'supported') {
          const battery = new EventTarget();
          battery.level = .78; battery.charging = false;
          window.__batteryMock = battery;
          Object.defineProperty(navigator, 'getBattery', { configurable: true, value: () => Promise.resolve(battery) });
        } else Object.defineProperty(navigator, 'getBattery', { configurable: true, value: mode === 'rejected' ? () => Promise.reject(new Error('denied')) : undefined });
      }, mode);
      await page.goto(base);
      await page.getByRole('button', { name: 'Skip intro' }).click();
      if (mode === 'supported') {
        await page.locator('.tray-battery').getByText('Battery 78%').waitFor();
        await page.evaluate(() => { window.__batteryMock.level = .42; window.__batteryMock.charging = true; window.__batteryMock.dispatchEvent(new Event('levelchange')); window.__batteryMock.dispatchEvent(new Event('chargingchange')); });
        await page.locator('.tray-battery').getByText(/Battery 42%/).waitFor();
      } else await page.locator('.tray-battery').getByText('Battery unavailable').waitFor();
      await page.close();
    }
    console.log('PASS v2.1 battery supported/charging/rejected/unsupported, legacy migration, PDF SHA-256');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
