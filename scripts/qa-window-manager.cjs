const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.QA_URL || 'http://127.0.0.1:5173';
const key = 'dimas.os.v2.window-layout';
const near = (a, b, tolerance = 2) => Math.abs(a - b) <= tolerance;
async function open(page, name) {
  await page.getByRole('button', { name: /Mulai$/ }).click();
  await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name, exact: true }).click();
  await page.locator('.os-window.active').waitFor();
}
async function drag(page, selector, dx, dy) {
  const box = await page.locator(selector).boundingBox();
  assert.ok(box, `Missing ${selector}`);
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 5 }); await page.mouse.up();
}
async function rect(page, selector = '.os-window.active') { return page.locator(selector).evaluate(el => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; }); }
async function inside(page, selector = '.os-window.active') {
  const b = await rect(page, selector), v = page.viewportSize();
  assert.ok(b.x >= -1 && b.y >= -1 && b.x + b.width <= v.width + 1 && b.y + b.height <= v.height - 48 + 1, JSON.stringify({ b, v }));
}
(async () => {
  fs.mkdirSync('.qa/v2', { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 360, height: 800 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce', hasTouch: true });
      const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.goto(base+'/?lang=id'); await page.getByRole('button', { name: 'Lewati pembukaan' }).click();
      await open(page, 'Petualangan');
      await page.locator('.room-scene .hotspot').first().waitFor();
      await page.screenshot({ path: `.qa/v2/window-normal-${viewport.width}.png` });
      if (viewport.width > 700) {
        const initial = await rect(page);
        await drag(page, '.os-window.active .titlebar-label', 80, 45);
        const moved = await rect(page);
        assert.ok(moved.x > initial.x + 60 && moved.y >= initial.y, JSON.stringify({ initial, moved }));
        await inside(page);
        for (const direction of ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw']) {
          const before = await rect(page);
          const dx = direction.includes('e') ? -18 : direction.includes('w') ? 18 : 0;
          const dy = direction.includes('s') ? -18 : direction.includes('n') ? 18 : 0;
          await drag(page, `.os-window.active .resize-${direction}`, dx, dy);
          const after = await rect(page);
          assert.ok(!near(before.width, after.width) || !near(before.height, after.height), `Resize ${direction}`);
          await inside(page);
        }
        await drag(page, '.os-window.active .resize-se', -2000, -2000);
        const minimum = await rect(page);
        assert.ok(minimum.width >= 360 && minimum.height >= 250 && minimum.width <= 361 && minimum.height <= 251, JSON.stringify(minimum));
        await inside(page);
        assert.ok(await page.locator('.os-window.active .window-body').evaluate(el => el.scrollWidth <= el.clientWidth + 2), 'Minimum width must not create horizontal overflow');
        assert.ok(await page.locator('.os-window.active .room-scene').evaluate(scene => {
          const box = scene.getBoundingClientRect();
          return [...scene.querySelectorAll('.hotspot')].every(hotspot => { const r = hotspot.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom; });
        }), 'Hotspots remain aligned within resized scene');
        await page.locator('.window-menu summary').focus(); await page.keyboard.press('Enter');
        const beforeKeyboard = await rect(page);
        await page.getByRole('button', { name: 'Geser kanan' }).focus(); await page.keyboard.press('Enter');
        assert.ok((await rect(page)).x > beforeKeyboard.x);
        await page.locator('.window-menu summary').focus(); await page.keyboard.press('Enter');
        await page.screenshot({ path: `.qa/v2/window-resized-${viewport.width}.png` });
        await page.getByRole('button', { name: 'Maksimalkan Petualangan' }).click();
        let b = await rect(page); assert.ok(near(b.x, 0) && near(b.y, 0) && near(b.width, viewport.width) && near(b.height, viewport.height - 48));
        await page.screenshot({ path: `.qa/v2/window-maximized-${viewport.width}.png` });
        await page.getByRole('button', { name: 'Pulihkan Petualangan' }).click();
        b = await rect(page); assert.ok(near(b.width, (await rect(page)).width));
        await page.locator('.os-window.active .titlebar-label').dblclick();
        assert.ok(near((await rect(page)).width, viewport.width));
        await page.locator('.os-window.active .titlebar-label').dblclick();
        await open(page, 'Proyek Saya');
        assert.equal(await page.locator('.os-window').count(), 2);
        await page.screenshot({ path: `.qa/v2/window-multi-${viewport.width}.png` });
        await page.locator('.window-projects .folder-column').getByRole('button', { name: 'Web Development' }).click();
        assert.ok(await page.locator('.window-projects .folder-column').getByRole('button', { name: 'Web Development' }).evaluate(el => el.classList.contains('selected')));
        await page.locator('.window-adventure .titlebar-label').click();
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('active')));
        await page.getByRole('button', { name: 'Minimalkan Petualangan' }).last().click();
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('minimized')));
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Pulihkan Petualangan' }).click();
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('active')));
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Aktifkan Proyek Saya' }).click();
        assert.ok(await page.locator('.window-projects .folder-column').getByRole('button', { name: 'Web Development' }).evaluate(el => el.classList.contains('selected')), 'Project explorer state survives window switching');
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Aktifkan Petualangan' }).click();
        const saved = await rect(page, '.window-adventure');
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Minimalkan Petualangan' }).click();
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('minimized')));
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Pulihkan Petualangan' }).click();
        await page.reload(); await page.locator('.desktop').waitFor(); await open(page, 'Petualangan');
        assert.ok(near((await rect(page)).x, saved.x));
        const normal = await rect(page);
        for (const [mode, x, y] of [['left', 1, 180], ['right', viewport.width - 1, 180], ['maximized', viewport.width / 2, 1]]) {
          const bar = await page.locator('.os-window.active .titlebar-label').boundingBox();
          await page.mouse.move(bar.x + 50, bar.y + 10); await page.mouse.down(); await page.mouse.move(x, y, { steps: 7 });
          assert.equal(await page.locator(`.snap-${mode}`).count(), 1);
          await page.mouse.up();
          const snapped = await rect(page);
          assert.ok(near(snapped.x, mode === 'right' ? Math.ceil(viewport.width / 2) : 0));
          assert.ok(near(snapped.width, mode === 'maximized' ? viewport.width : Math.ceil(viewport.width / 2)), JSON.stringify({ mode, snapped }));
          await page.screenshot({ path: `.qa/v2/window-snap-${mode}-${viewport.width}.png` });
        }
        await page.getByRole('button', { name: 'Pulihkan Petualangan' }).click();
        const restored = await rect(page);
        assert.ok(near(restored.x, normal.x) && near(restored.y, normal.y) && near(restored.width, normal.width) && near(restored.height, normal.height), JSON.stringify({ normal, restored }));
        await open(page, 'Pengaturan');
        await page.getByRole('button', { name: 'Reset Tata Letak Jendela' }).click();
        assert.equal(await page.evaluate(key => localStorage.getItem(key), key), null);
        await inside(page);
        const beforeBreakpoint = await rect(page, '.window-settings');
        await page.setViewportSize({ width: 720, height: 650 });
        await page.waitForFunction(() => { const b = document.querySelector('.window-settings')?.getBoundingClientRect(); return b && b.right <= innerWidth + 1 && b.bottom <= innerHeight - 48 + 1; });
        await inside(page, '.window-settings');
        await page.setViewportSize({ width: 390, height: 844 });
        await page.waitForFunction(() => window.innerWidth === 390 && document.querySelector('.window-settings')?.getBoundingClientRect().width < 390);
        await inside(page, '.window-settings');
        await page.setViewportSize(viewport);
        await page.waitForFunction(() => { const b = document.querySelector('.window-settings')?.getBoundingClientRect(); return b && b.right <= innerWidth + 1 && b.bottom <= innerHeight - 48 + 1; });
        await inside(page, '.window-settings');
        const afterBreakpoint = await rect(page, '.window-settings');
        assert.ok(near(afterBreakpoint.x, beforeBreakpoint.x) && near(afterBreakpoint.width, beforeBreakpoint.width), 'Desktop bounds survive mobile breakpoint');
        await page.evaluate(key => localStorage.setItem(key, '{rusak'), key);
        await page.reload(); await page.locator('.desktop').waitFor(); await open(page, 'Kontak'); await inside(page);
      } else {
        const controls = page.locator('.os-window.active .window-controls button:visible');
        assert.ok(await controls.count() >= 2);
        for (const button of await controls.all()) { const b = await button.boundingBox(); assert.ok(b.width >= 44 && b.height >= 44); }
        await page.getByRole('button', { name: 'Minimalkan Petualangan' }).last().click();
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Pulihkan Petualangan' }).click();
        await open(page, 'Proyek Saya');
        await page.screenshot({ path: `.qa/v2/window-mobile-${viewport.width}.png` });
        await page.locator('.taskbar-windows').getByRole('button', { name: 'Aktifkan Petualangan' }).click();
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('active')));
        await page.touchscreen.tap(viewport.width - 80, 80);
        assert.ok(await page.locator('.window-adventure').evaluate(el => el.classList.contains('minimized')));
      }
      assert.deepEqual(errors, []);
      await page.close(); console.log(`PASS window manager ${viewport.width}×${viewport.height}`);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
