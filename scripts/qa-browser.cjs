const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const phase = process.argv[2] || 'X01';
const base = process.env.QA_URL || 'http://127.0.0.1:5173';

async function launchApp(page, name) {
  await page.getByRole('button', { name: /Mulai$/ }).click();
  await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name, exact: true }).click();
}

(async () => {
  fs.mkdirSync('.qa/v2', { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    const viewports = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
    if (Number(phase.slice(1)) >= 9) viewports.push({ width: 1366, height: 768 }, { width: 360, height: 800 });
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      const errors = [];
      await page.addInitScript(() => { window.__audioPlays = 0; const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__audioPlays++; return play.call(this); }; });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base);
      await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
      await launchApp(page, 'Petualangan');
      for (const mode of ['pagi', 'sore', 'malam', 'hujan']) {
        await page.getByLabel('Suasana', { exact: true }).selectOption(mode);
        const on = await page.locator('.scene-image').getAttribute('src');
        await page.getByRole('button', { name: 'Lampu', exact: true }).click();
        const off = await page.locator('.scene-image').getAttribute('src');
        assert.notEqual(on, off, 'Lampu must change the actual background');
        await page.getByRole('button', { name: 'Lampu', exact: true }).click();
      }
      assert.equal(await page.locator('.rain-overlay').count(), 1);
      assert.equal(await page.locator('.scene-paused').count(), 1, 'Reduced motion stops animation');
      await page.getByLabel('Suasana', { exact: true }).selectOption('otomatis');
      if (Number(phase.slice(1)) >= 3) {
        await page.getByRole('button', { name: 'Karakter Dimas', exact: true }).click();
        const dialog = page.getByRole('dialog', { name: 'Dialog Dimas', exact: true });
        await dialog.getByRole('button', { name: 'Tentang saya', exact: true }).click();
        await dialog.getByText(/mahasiswa S1 Teknik Informatika/).waitFor();
        await dialog.getByRole('button', { name: 'Kembali', exact: true }).click();
        await dialog.getByRole('button', { name: 'Hobi saya', exact: true }).click();
        await dialog.getByText(/belum dikonfirmasi/).waitFor();
        await page.keyboard.press('Escape');
        assert.equal(await dialog.count(), 0);
        assert.ok(await page.getByRole('button', { name: 'Karakter Dimas', exact: true }).evaluate(el => el === document.activeElement));
      }
      if (phase !== 'X01') {
        for (const [name, objects] of [['Pesisir Bawean', ['Perahu', 'Rumah pesisir', 'Papan petunjuk', 'Bangku']], ['Kampus UNESA', ['Gedung kampus', 'Papan kegiatan', 'Bangku kampus']]]) {
          await launchApp(page, 'Peta Dunia');
          await page.locator('.os-window.active').getByRole('button', { name: new RegExp(name) }).click();
          for (const object of objects) {
            await page.locator('.os-window.active').getByRole('button', { name: object, exact: true }).click();
            await page.getByRole('dialog', { name: 'Dialog lokasi' }).waitFor();
            await page.getByRole('button', { name: 'Tutup dialog', exact: true }).click();
          }
          await page.locator('.os-window.active').getByRole('button', { name: 'Kembali ke ruang' }).click();
          await page.getByLabel('Suasana', { exact: true }).waitFor();
        }
      }
      if (Number(phase.slice(1)) >= 4) {
        await launchApp(page, 'Jurnal Misi');
        assert.equal(await page.getByRole('progressbar', { name: 'Jelajahi tiga dunia' }).getAttribute('value'), '3');
        const before = await page.evaluate(() => localStorage.getItem('dimas-os:v2:state'));
        await page.reload();
        await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
        await launchApp(page, 'Pencapaian Penjelajah');
        await page.getByRole('heading', { name: 'Penjelajah Dunia', exact: true }).waitFor();
        assert.equal(await page.evaluate(() => localStorage.getItem('dimas-os:v2:state')), before);
      }
      if (Number(phase.slice(1)) >= 5) {
        await launchApp(page, 'Terminal');
        const input = page.getByRole('textbox', { name: 'Perintah terminal' });
        await input.fill('help'); await input.press('Enter');
        await page.getByRole('log').getByText(/Daftar perintah/).waitFor();
        await input.fill('<img src=x onerror=alert(1)>'); await input.press('Enter');
        assert.equal(await page.getByRole('log').locator('img').count(), 0);
        await input.press('ArrowUp'); assert.equal(await input.inputValue(), '<img src=x onerror=alert(1)>');
        await input.fill('rahasia'); await input.press('Enter');
        await page.getByRole('log').getByText(/Pesan rahasia:/).waitFor();
        await input.fill('github'); await input.press('Enter');
        assert.equal(await page.getByRole('log').getByRole('link').getAttribute('href'), 'https://github.com/god1mas');
        await input.fill('cls'); await input.press('Enter');
        assert.equal(await page.getByRole('log').innerText(), '');
      }
      if (Number(phase.slice(1)) >= 6) {
        assert.equal(await page.evaluate(() => window.__audioPlays), 0, 'Audio must not autoplay');
        await launchApp(page, 'Pengaturan');
        await page.locator('.os-window.active').getByRole('button', { name: 'Malam', exact: true }).click();
        await page.locator('.os-window.active').getByRole('button', { name: 'Pesisir Bawean', exact: true }).click();
        await page.getByRole('checkbox', { name: 'Kurangi gerakan', exact: true }).check();
        assert.equal(await page.locator('.desktop').getAttribute('data-wallpaper'), 'bawean');
        await page.reload(); await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
        assert.ok((await page.locator('.desktop').getAttribute('class')).includes('theme-night'));
        assert.equal(await page.locator('.desktop').getAttribute('data-wallpaper'), 'bawean');
        await launchApp(page, 'Pemutar Musik');
        assert.equal(await page.evaluate(() => window.__audioPlays), 0);
        await page.getByRole('button', { name: 'Putar', exact: true }).click();
        await page.getByRole('button', { name: 'Jeda', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Berikutnya', exact: true }).click();
        await page.getByRole('heading', { name: 'Angin Pesisir', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Jeda', exact: true }).click();
        await page.getByRole('button', { name: 'Putar', exact: true }).waitFor();
        await page.getByRole('button', { name: 'Bisukan', exact: true }).click();
        assert.equal(await page.getByRole('button', { name: 'Aktifkan suara' }).getAttribute('aria-pressed'), 'true');
      }
      if (Number(phase.slice(1)) >= 7) {
        await launchApp(page, 'Arkade Retro');
        await page.getByRole('button', { name: /Ular Pixel/ }).click();
        await page.getByRole('button', { name: 'Mulai permainan', exact: true }).click();
        await page.waitForFunction(() => document.querySelector('.snake-board').dataset.head !== '6,7');
        await page.getByRole('button', { name: 'Jeda', exact: true }).click();
        const head = await page.locator('.snake-board').getAttribute('data-head');
        await page.waitForTimeout(350);
        assert.equal(await page.locator('.snake-board').getAttribute('data-head'), head);
        await page.getByRole('button', { name: 'Kembali ke arkade', exact: false }).click();
        await page.getByRole('button', { name: /Pong Retro/ }).click();
        await page.getByRole('button', { name: 'Mulai permainan', exact: true }).click();
        await page.waitForFunction(() => document.querySelector('.pong-board').dataset.ball !== '200.0');
        await launchApp(page, 'Jurnal Misi');
        assert.equal(await page.locator('.pong-board').getAttribute('data-running'), 'false');
        const ball = await page.locator('.pong-board').getAttribute('data-ball'); await page.waitForTimeout(150);
        assert.equal(await page.locator('.pong-board').getAttribute('data-ball'), ball);
        await launchApp(page, 'Arkade Retro');
        await page.getByRole('button', { name: 'Kembali ke arkade', exact: false }).click();
        await page.getByRole('button', { name: /Tiga Segaris/ }).click();
        await page.getByRole('button', { name: 'Mulai permainan', exact: true }).click();
        for (const cell of [0,3,1,4,2]) await page.locator('[data-cell="' + cell + '"]').click();
        await page.getByRole('status').filter({ hasText: 'X menang' }).waitFor();
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('dimas-os:v2:state')).highScores.ttt), 10);
      }
      if (Number(phase.slice(1)) >= 8) {
        await launchApp(page, 'Mode Rekruter');
        await page.locator('.featured-projects article').first().waitFor();
        assert.equal(await page.locator('.featured-projects article').count(), 9);
        await page.locator('.featured-projects button').first().click();
        await page.locator('.os-window.active.window-projects').waitFor();
        await launchApp(page, 'Mode Rekruter');
        await page.locator('.featured-projects').getByRole('button', { name: 'Lihat Bawean Menfess →', exact: true }).click();
        const menfess = page.locator('.os-window.active.window-projects');
        await menfess.getByRole('heading', { name: 'Bawean Menfess', exact: true }).waitFor();
        assert.equal(await menfess.getByRole('link', { name: 'Buka website ↗' }).getAttribute('href'), 'https://bawean-menfess.vercel.app');
        await launchApp(page, 'Pohon Keahlian');
        await page.getByRole('button', { name: 'Aplikasi Mobile', exact: true }).click();
        await page.locator('.evidence-list button').first().click();
        await page.locator('.os-window.active.window-projects').getByRole('heading', { name: /KelasKu/i }).waitFor();
        await launchApp(page, 'Catatan Developer');
        await page.locator('.note-status').getByText(/belum dikonfirmasi/).waitFor();
        await page.getByRole('button', { name: /Studi & pengalaman praktikum/ }).click();
        await page.locator('.note-body').getByText(/September/).waitFor();
        await page.goto(base + '/?mode=recruiter');
        await page.locator('.os-window.active.window-recruiter').waitFor();
        await page.locator('.recruiter-intro').waitFor();
        assert.equal(await page.getByRole('button', { name: 'Lewati pembukaan' }).count(), 0);
      }
      await page.screenshot({ path: `.qa/v2/${phase}-${viewport.width}.png` });
      await page.waitForFunction(() => [...document.images].filter(img => { const r = img.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && !img.closest('.os-window:not(.active)'); }).every(img => img.complete && img.naturalWidth > 0));
      assert.equal(errors.length, 0, errors.join('\n'));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No page overflow');
      await page.close();
      console.log(`PASS ${phase}: ${viewport.width}×${viewport.height}`);
    }
    console.log(`PASS ${phase}: ambience, lamp variants, reduced motion, images, console, desktop/mobile`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
