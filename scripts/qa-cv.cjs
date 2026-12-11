const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const base = process.env.QA_URL || 'http://127.0.0.1:5173';
const url = '/assets/documents/CV-Dimas-Abdus-Syukur.pdf';
const filename = 'CV-Dimas-Abdus-Syukur.pdf';
const source = fs.readFileSync(path.join(__dirname, '../public', url));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const originalHash = 'fbd4138d039cdc28ca76c9cccf6b782b567a0c16a801d9f60becef49e49e78e0';

async function openFromStart(page, name) {
  await page.getByRole('button', { name: /Mulai$/ }).click();
  await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name, exact: true }).click();
}

async function rect(locator) {
  return locator.evaluate(element => { const b = element.getBoundingClientRect(); return { width: b.width, height: b.height }; });
}

(async () => {
  fs.mkdirSync('.qa/v2.1', { recursive: true });
  assert.equal(source.length, 100678);
  assert.equal(hash(source), originalHash, 'Shipped asset must match the owner-provided PDF');
  assert.equal((source.toString('latin1').match(/\/Type\s*\/Page(?!s)\b/g) || []).length, 2);
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ acceptDownloads: true });
    const response = await context.request.get(base + url);
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /application\/pdf/i);
    assert.equal(hash(await response.body()), hash(source), 'Served PDF must match the repository asset');
    console.log(`PASS PDF HTTP 200, application/pdf, SHA-256 ${hash(source)}`);

    for (const viewport of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 360, height: 800 }]) {
      const page = await context.newPage();
      await page.setViewportSize(viewport);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base+'/?lang=id');
      await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
      if (viewport.width <= 700) {
        await page.getByRole('navigation', { name: 'Aplikasi mobile' }).getByRole('button', { name: 'CV', exact: true }).click();
      } else {
        await page.getByRole('complementary', { name: 'Akses cepat' }).getByRole('button', { name: 'Lihat CV / Resume →' }).click();
      }
      const window = page.locator('.window-cv.active');
      await window.getByRole('heading', { name: 'Curriculum Vitae' }).waitFor();
      await window.getByRole('link', { name: 'Unduh CV' }).waitFor();
      assert.match(await window.innerText(), /Dimas Abdus Syukur/);
      assert.match(await window.innerText(), /2 halaman/);
      assert.match(await window.innerText(), /100\.678 byte/);
      const downloadLink = window.getByRole('link', { name: 'Unduh CV' });
      const newTabLink = window.getByRole('link', { name: /Buka PDF di Tab Baru/ });
      for (const link of [downloadLink, newTabLink]) assert.equal(await link.getAttribute('href'), url);
      assert.equal(await newTabLink.getAttribute('target'), '_blank');
      assert.equal(await downloadLink.getAttribute('download'), filename);
      const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.click()]);
      assert.equal(download.suggestedFilename(), filename);
      assert.equal(hash(fs.readFileSync(await download.path())), hash(source), 'Downloaded PDF must match the original');
      if (viewport.width > 700) {
        if (await page.evaluate(() => navigator.pdfViewerEnabled)) {
          assert.equal(await window.locator('object[type="application/pdf"]').getAttribute('data'), url);
        } else {
          await window.getByText('Pratinjau tidak tersedia di jendela ini.').waitFor();
        }
        const before = await rect(window);
        const handle = await window.locator('.resize-se').boundingBox();
        await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
        await page.mouse.down(); await page.mouse.move(handle.x - 80, handle.y - 70, { steps: 5 }); await page.mouse.up();
        const resized = await rect(window);
        assert.ok(resized.width < before.width && resized.height < before.height, 'CV window can be resized');
        await window.getByRole('button', { name: 'Maksimalkan CV' }).click();
        const maximized = await rect(window);
        assert.equal(maximized.width, viewport.width);
        assert.equal(maximized.height, viewport.height - 48);
        await window.getByRole('button', { name: 'Pulihkan CV' }).click();
        await window.getByRole('button', { name: 'Minimalkan CV' }).click();
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Pulihkan CV' }).click();
        await window.getByRole('link', { name: 'Unduh CV' }).waitFor();
      } else {
        assert.equal(await window.locator('object[type="application/pdf"]').count(), 0);
        await window.getByText('Pratinjau tidak tersedia di jendela ini.').waitFor();
        const controls = window.locator('.window-controls button:visible');
        for (const control of await controls.all()) {
          const box = await control.boundingBox();
          assert.ok(box.width >= 44 && box.height >= 44);
        }
      }
      await page.screenshot({ path: `.qa/v2.1/cv-viewer-${viewport.width}.png` });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal page overflow');
      assert.deepEqual(errors, []);
      if (viewport.width === 1440) {
        const [popup] = await Promise.all([page.waitForEvent('popup'), newTabLink.click()]);
        if (popup.url()) assert.equal(new URL(popup.url()).pathname, url);
        await popup.close();
      }
      await page.close();
      console.log(`PASS CV viewer ${viewport.width}×${viewport.height}, download and window controls`);
    }

    const recruiter = await context.newPage();
    await recruiter.goto(base + '/?mode=recruiter');
    const directDownload = recruiter.getByRole('link', { name: 'Unduh CV' });
    await directDownload.waitFor();
    assert.equal(await directDownload.getAttribute('href'), url);
    assert.equal(await directDownload.getAttribute('download'), filename);
    await openFromStart(recruiter, 'Tentang Saya');
    await recruiter.getByRole('button', { name: 'Lihat CV', exact: true }).click();
    await recruiter.locator('.window-cv.active').getByRole('heading', { name: 'Curriculum Vitae' }).waitFor();
    await openFromStart(recruiter, 'Kontak');
    await recruiter.locator('.window-contact.active').getByRole('button', { name: 'Lihat CV', exact: true }).click();
    await recruiter.locator('.window-cv.active').getByRole('heading', { name: 'Curriculum Vitae' }).waitFor();
    await recruiter.close();
    console.log('PASS recruiter direct download, Start menu, About and Contact CV access');

    const native = await context.newPage();
    await native.setViewportSize({ width: 1440, height: 900 });
    await native.addInitScript(() => Object.defineProperty(Navigator.prototype, 'pdfViewerEnabled', { configurable: true, get: () => true }));
    await native.goto(base + '/?mode=recruiter');
    await openFromStart(native, 'CV');
    assert.equal(await native.locator('.window-cv object[type="application/pdf"]').getAttribute('data'), url);
    await native.screenshot({ path: '.qa/v2.1/cv-native-embed-markup-1440.png' });
    await native.close();
    console.log('PASS native PDF embed markup when browser reports PDF support');

    const missing = await context.newPage();
    await missing.route('**/assets/documents/CV-Dimas-Abdus-Syukur.pdf', route => route.request().method() === 'HEAD' ? route.fulfill({ status: 404 }) : route.continue());
    await missing.goto(base + '/?mode=recruiter');
    await openFromStart(missing, 'CV');
    await missing.getByRole('alert').getByText('CV tidak dapat dimuat.').waitFor();
    await missing.unroute('**/assets/documents/CV-Dimas-Abdus-Syukur.pdf');
    await missing.getByRole('button', { name: 'Coba lagi' }).click();
    await missing.getByRole('link', { name: 'Unduh CV' }).last().waitFor();
    await missing.close();
    console.log('PASS CV missing-file error and retry');
    await context.close();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
