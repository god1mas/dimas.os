const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.QA_URL || 'http://127.0.0.1:4173';
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      await page.route('**/assets/Terminal-*.js', route => route.abort());
      await page.goto(base+'/?lang=id');
      await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
      await page.getByRole('button', { name: /Mulai$/ }).click();
      await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name: 'Terminal', exact: true }).click();
      const alert = page.getByRole('alert').filter({ has: page.getByRole('heading', { name: 'Aplikasi tidak dapat dimuat' }) });
      await alert.waitFor();
      assert.equal(await page.locator('.window-terminal').count(), 1, 'Window remains available');
      await alert.getByRole('button', { name: 'Tutup jendela' }).click();
      assert.equal(await page.locator('.window-terminal').count(), 0);
      await page.getByRole('button', { name: /Mulai$/ }).click();
      await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name: 'Kontak', exact: true }).click();
      await page.getByRole('heading', { name: 'Mari terhubung' }).waitFor();
      await page.close();
      console.log('PASS lazy load failure: ' + viewport.width + '×' + viewport.height);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
