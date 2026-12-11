const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.QA_URL || 'http://127.0.0.1:5173';
const key = 'dimas-os:v2:state';
async function app(page, name) {
  await page.getByRole('button', { name: /Mulai$/ }).click();
  await page.getByRole('navigation', { name: 'Menu Mulai' }).getByRole('button', { name, exact: true }).click();
  await page.locator('.os-window.active .window-body').waitFor();
}
async function fit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const overflow = await page.locator('.os-window.active .window-body,.os-window.active .explorer-main').evaluateAll(elements => elements.filter(el => el.scrollWidth > el.clientWidth + 2).map(el => el.className));
  assert.deepEqual(overflow, [], 'No content overflow');
}
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    if (!process.argv.includes('--audio-only')) {
    for (const viewport of [{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:360,height:800}]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce', hasTouch: true });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base+'/?lang=id');
      await page.locator('.desktop').waitFor(); // Verify automatic boot completes.
      if (viewport.width > 700) {
        const shortcut = page.getByRole('button', { name: 'Komputer Saya', exact:true });
        const bounds = await shortcut.boundingBox();
        assert.ok(bounds.width <= 110 && bounds.height <= 80, 'Proportional hover');
        await shortcut.hover();
        await page.screenshot({ path: '.qa/v2/hover-' + viewport.width + '.png' });
        await shortcut.click(); await page.getByRole('button',{name:'Tutup Selamat Datang'}).click();
        assert.ok(await shortcut.evaluate(el => el === document.activeElement), 'Restore shortcut focus');
      }
      await app(page, 'Perjalanan');
      for (const phrase of ['Pulau Bawean', '2024', 'September', 'Februari', 'Infinite Learning Indonesia', 'Nutriva', 'IMBAS', 'Bawean Menfess']) assert.ok(await page.locator('.os-window.active').getByText(phrase,{exact:false}).count());
      assert.equal(await page.locator('.os-window.active').getByRole('button',{name:/Buka daftar proyek|Jelajahi karya/}).count(),0);
      await fit(page);
      await app(page, 'Kontak');
      const active = page.locator('.os-window.active');
      assert.equal(await active.getByRole('link',{name:'Kirim email ↗'}).getAttribute('href'),'mailto:dimasabdussyukur@gmail.com');
      assert.equal(await active.getByRole('link',{name:'Buka LinkedIn ↗'}).getAttribute('href'),'https://www.linkedin.com/in/dimas-abdus-syukur-b14720316/');
      await fit(page);
      await active.getByRole('button',{name:'Lihat CV',exact:true}).click();
      await page.getByRole('heading',{name:'Curriculum Vitae'}).waitFor();
      await page.getByRole('button',{name:'Tutup CV',exact:true}).click();
      assert.ok(await page.getByRole('button',{name:'Lihat CV',exact:true}).evaluate(el => el === document.activeElement));
      await app(page,'Proyek Saya');
      await page.getByRole('button',{name:'Lainnya',exact:true}).click();
      await page.getByRole('button',{name:/BasketInsight/}).click();
      await page.getByRole('heading',{name:'BasketInsight',exact:true}).waitFor();
      await fit(page);
      assert.equal(await page.locator('.os-window.active').getByRole('link',{name:/demo/i}).count(),0);
      await page.getByRole('button',{name:'Proyek lainnya'}).click();
      await page.getByRole('button',{name:'Semua proyek',exact:true}).click();
      assert.equal(await page.locator('.project-file').count(),11);
      await page.getByRole('button',{name:'Web Development',exact:true}).click();
      await page.locator('.project-file').filter({hasText:'Bawean Menfess'}).click();
      const menfess = page.locator('.os-window.active.window-projects');
      await menfess.getByRole('heading',{name:'Bawean Menfess',exact:true}).waitFor();
      assert.equal(await menfess.getByRole('link',{name:/Lihat Repository/}).getAttribute('href'),'https://github.com/god1mas/bawean-menfess');
      assert.equal(await menfess.getByRole('link',{name:/Buka Website/}).getAttribute('href'),'https://bawean-menfess.vercel.app/');
      assert.equal(await menfess.getByRole('link',{name:/Buka Website/}).getAttribute('target'),'_blank');
      await fit(page);
      await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).events['project:viewed']?.includes('bawean-menfess'),key);
      await page.getByRole('button',{name:'Proyek lainnya'}).click();
      await page.getByRole('button',{name:'Semua proyek',exact:true}).click();
      assert.equal(await page.getByRole('button',{name:/Struktiva|Finger Vein Attendance/}).count(),0);
      await page.getByRole('button',{name:/Nutriva/}).click();
      await page.getByRole('heading',{name:'Nutriva',exact:true}).waitFor();
      assert.equal(await page.getByRole('link',{name:/Buka Website/}).getAttribute('href'),'https://nutriva-id.netlify.app/');
      assert.equal(await page.locator('.project-shot img').count(),1);
      await page.getByRole('button',{name:'Proyek lainnya'}).click();
      await app(page,'Petualangan');
      for (const [object, windowName] of [['Komputer','Proyek Saya'],['Rak buku','Pohon Keahlian'],['Peta Bawean','Peta Dunia'],['Sertifikat','Pencapaian'],['Papan catatan','Catatan Developer'],['Smartphone','Kontak']]) {
        await page.getByRole('button',{name:object,exact:true}).click();
        await page.getByRole('button',{name:'Tutup '+windowName,exact:true}).waitFor();
        await app(page,'Petualangan');
      }
      const previous = await page.getByLabel('Suasana',{exact:true}).inputValue();
      await page.getByRole('button',{name:'Jendela',exact:true}).click();
      assert.notEqual(await page.getByLabel('Suasana',{exact:true}).inputValue(),previous);
      for (let i=0;i<5;i++) await page.getByRole('button',{name:'Lampu',exact:true}).click();
      await page.getByRole('button',{name:'Dumbbell',exact:true}).click();
      await page.getByRole('button',{name:'Lihat animasi latihan',exact:true}).click();
      await page.getByRole('button',{name:'Karakter Dimas',exact:true}).click();
      const dialog = page.getByRole('dialog',{name:'Dialog Dimas'});
      const buttons = dialog.getByRole('button');
      await buttons.last().focus(); await page.keyboard.press('Tab');
      assert.ok(await buttons.first().evaluate(el => el === document.activeElement), 'Dialog traps focus');
      await page.keyboard.press('Escape');
      const progress = await page.evaluate(key => JSON.parse(localStorage.getItem(key)),key);
      assert.equal(progress.events['hotspot:developer'].length,10);
      assert.ok(progress.events['secret:found'].includes('exercise'));
      assert.ok(progress.events['secret:found'].includes('lamp-ritual'));
      await fit(page);
      await app(page,'Terminal');
      for (const [command, appId] of [['profil','about'],['proyek','projects'],['keahlian','skills'],['perjalanan','journey'],['kontak','contact'],['cv','cv'],['peta','world-map'],['misi','missions']]) {
        const field = page.getByRole('textbox',{name:'Perintah terminal'});
        await field.fill(command); await field.press('Enter');
        await page.locator('.window-' + appId + '.active').waitFor();
        await app(page,'Terminal');
      }
      const field = page.getByRole('textbox',{name:'Perintah terminal'});
      await field.fill('draft'); await field.press('ArrowUp'); await field.press('ArrowDown');
      assert.equal(await field.inputValue(),'draft');
      await field.fill('keluar'); await field.press('Enter');
      assert.equal(await page.locator('.window-terminal').count(),0);
      await app(page,'Arkade Retro');
      await page.getByRole('button',{name:/Ular Pixel/}).click();
      await page.getByRole('button',{name:'Mulai permainan',exact:true}).click();
      await page.keyboard.press('Space');
      assert.equal(await page.locator('.snake-board').getAttribute('data-running'),'false');
      await page.keyboard.press('Space');
      assert.equal(await page.locator('.snake-board').getAttribute('data-running'),'true');
      await page.getByRole('button',{name:'Gerak atas',exact:true}).tap();
      await page.waitForFunction(() => +document.querySelector('.snake-board').dataset.head.split(',')[1] < 7);
      await page.getByRole('button',{name:'Tutup Arkade Retro',exact:true}).click();
      assert.equal(await page.locator('.snake-board').count(),0);
      await page.getByRole('button',{name:/Mulai$/}).focus(); await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('navigation',{name:'Menu Mulai'}).count(),0);
      assert.ok(await page.getByRole('button',{name:/Mulai$/}).evaluate(el=>el===document.activeElement));
      assert.deepEqual(errors,[]);
      console.log('PASS regression: ' + viewport.width + '×' + viewport.height);
      await page.close();
    }
    // Verify every shipped runtime asset can be served, without a browser download.
    const assets = fs.readdirSync('public/assets',{recursive:true}).filter(file=>fs.statSync(path.join('public/assets',file)).isFile());
    const assetContext = await browser.newContext();
    for (const asset of assets) {
      const response = await assetContext.request.get(base+'/assets/'+asset.replaceAll('\\','/'));
      assert.equal(response.status(),200,asset);
    }
    await assetContext.close();
    console.log('PASS: all ' + assets.length + ' runtime assets return HTTP 200');
    for (const blocked of [false,true]) {
      const page = await browser.newPage();
      await page.addInitScript(({key,blocked}) => {
        localStorage.setItem('dimas-os:v1:state','preserve-v1');
        localStorage.setItem(key,'{corrupted');
        if (blocked) {
          Storage.prototype.getItem = () => { throw new DOMException('Denied','SecurityError'); };
          Storage.prototype.setItem = () => { throw new DOMException('Denied','QuotaExceededError'); };
        }
      },{key,blocked});
      await page.goto(base+'/?mode=recruiter&lang=id');
      await app(page,'Jurnal Misi');
      if (blocked) await page.getByText('Penyimpanan perangkat tidak tersedia.',{exact:false}).waitFor();
      await page.getByRole('button',{name:'Reset progres penjelajah'}).click();
      await page.getByRole('button',{name:'Batal',exact:true}).click();
      await page.getByRole('button',{name:'Reset progres penjelajah'}).click();
      await page.getByRole('button',{name:'Ya, reset progres'}).click();
      if (!blocked) {
        assert.equal(await page.evaluate(()=>localStorage.getItem('dimas-os:v1:state')),'preserve-v1');
        assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).events,key),{});
      }
      await page.close();
    }
    console.log('PASS: unavailable/corrupt storage, reset confirmation, v1 preserved');
    }
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.__audios = [];
      const NativeAudio = window.Audio;
      window.Audio = function(...args) { const audio = new NativeAudio(...args); window.__audios.push(audio); return audio; };
      window.Audio.prototype = NativeAudio.prototype;
    });
    await page.route('**/*.ogg',route=>route.abort());
    await page.goto(base+'/?mode=recruiter&lang=id');
    await app(page,'Pemutar Musik');
    await page.getByRole('button',{name:'Putar',exact:true}).click();
    await page.waitForFunction(()=>window.__audios.some(audio=>audio.src.endsWith('.mp3') && !audio.paused && audio.duration > 0));
    await page.getByRole('button',{name:'Ulangi lagu',exact:true}).click();
    assert.ok(await page.evaluate(()=>window.__audios.find(audio=>audio.getAttribute('src')).loop));
    await page.getByRole('slider',{name:'Posisi lagu',exact:true}).fill('3');
    await page.waitForFunction(()=>window.__audios.find(audio=>audio.getAttribute('src')).currentTime>=3);
    await page.getByRole('button',{name:'Sebelumnya',exact:true}).click();
    await page.waitForFunction(()=>window.__audios.find(audio=>audio.getAttribute('src')).src.includes('kampus'));
    await page.getByRole('button',{name:'Jeda',exact:true}).click();
    assert.ok(await page.evaluate(()=>window.__audios.find(audio=>audio.getAttribute('src')).paused));
    await page.close();
    console.log('PASS: real MP3 fallback, loop, seek, previous, pause');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
