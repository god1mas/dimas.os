const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const base = (process.env.QA_URL || 'http://127.0.0.1:4173').replace(/\/$/,'');
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const assets = ['data-structures.pdf','gemini.png','basic-programming.pdf','pixcel.pdf','web-development.pdf'];
(async()=>{const browser=await chromium.launch({headless:true});try{
  for(const viewport of [{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:360,height:800}]){
    const ctx=await browser.newContext({viewport,reducedMotion:'reduce'});try{
      const page=await ctx.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(base); await page.getByRole('button',{name:'Skip intro'}).click();
      await page.locator('.start-button').click();
      await page.getByRole('navigation',{name:'Start menu'}).getByRole('button',{name:'Achievements',exact:true}).click();
      const gallery=page.locator('.certificate-gallery'); await gallery.waitFor();
      assert.equal(await gallery.locator('.certificate-card').count(),5);
      for(const card of await gallery.locator('.certificate-card').all()){
        const img=card.locator('img');await img.scrollIntoViewIfNeeded(); await img.evaluate(i=>i.decode());
        assert.ok(await img.evaluate(i=>i.naturalWidth>0));
        const href=await card.locator('.certificate-preview').getAttribute('href');assert.ok(assets.some(f=>href==='/assets/certificates/'+f));
        assert.equal(await card.locator('a[download]').getAttribute('href'),href);
      }
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.locator('.tray-language').click(); assert.equal(await page.locator('html').getAttribute('lang'),'id');
      await gallery.getByRole('heading',{name:'Sertifikat & kredensial'}).waitFor();
      assert.equal(await gallery.locator('.certificate-card').count(),5);
      assert.deepEqual(errors,[]);
      for(const name of assets){const response=await ctx.request.get(base+'/assets/certificates/'+name);assert.equal(response.status(),200);assert.match(response.headers()['content-type'],name.endsWith('.pdf')?/application\/pdf/:/image\/png/);assert.equal(hash(await response.body()),hash(fs.readFileSync(path.join(__dirname,'../public/assets/certificates',name))));}
      console.log(`PASS certificates EN/ID, images, links, original hashes: ${viewport.width}x${viewport.height}`);
    }finally{await ctx.close();}
  }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
