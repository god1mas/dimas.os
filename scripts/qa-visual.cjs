const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.QA_URL || 'http://127.0.0.1:5173';
const apps=[['recruiter','Mode Rekruter'],['projects','Proyek Saya'],['adventure','Petualangan'],['world-map','Peta Dunia'],['missions','Jurnal Misi'],['visitor-achievements','Pencapaian Penjelajah'],['terminal','Terminal'],['settings','Pengaturan'],['music','Pemutar Musik'],['arcade','Arkade Retro'],['skill-tree','Pohon Keahlian'],['journal','Catatan Developer'],['contact','Kontak']];
(async()=>{fs.mkdirSync('.qa/v2/visual',{recursive:true});const browser=await chromium.launch({headless:true});try{
for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:360,height:800},{width:1366,height:768}]){
 const page=await browser.newPage({viewport,reducedMotion:'reduce'});
 await page.goto(base+'/?lang=id');await page.getByRole('button',{name:'Lewati pembukaan'}).click();
 await page.waitForFunction(()=>[...document.images].filter(img=>img.getBoundingClientRect().height>0).every(img=>img.complete&&img.naturalWidth>0));
 await page.screenshot({path:'.qa/v2/visual/desktop-'+viewport.width+'.png'});
 await page.getByRole('button',{name:/Mulai$/}).click();
 await page.waitForFunction(()=>[...document.querySelectorAll('.start-menu img')].every(img=>img.complete&&img.naturalWidth>0));
 await page.screenshot({path:'.qa/v2/visual/menu-'+viewport.width+'.png'});
 await page.keyboard.press('Escape');
 if(process.argv.includes('--desktop-only')){await page.close();continue;}
 for(const[id,name]of apps){
  while(await page.locator('.os-window.active').count()) await page.locator('.os-window.active .window-controls button').last().click();
  while(await page.getByRole('button',{name:'Tutup notifikasi',exact:true}).count()) await page.getByRole('button',{name:'Tutup notifikasi',exact:true}).first().click();
  await page.getByRole('button',{name:/Mulai$/}).click();
  await page.getByRole('navigation',{name:'Menu Mulai'}).getByRole('button',{name,exact:true}).click();
  const body=page.locator('.window-'+id+' .window-body');
  await page.waitForFunction(()=>!document.querySelector('.os-window.active .plain-panel[role=status]'));
  await page.waitForFunction(()=>[...document.querySelectorAll('.os-window.active img')].filter(img=>img.getBoundingClientRect().height>0).every(img=>img.complete&&img.naturalWidth>0));
  assert.ok(await body.evaluate(el=>el.scrollWidth<=el.clientWidth+2),id+' overflow '+viewport.width);
  await page.screenshot({path:'.qa/v2/visual/'+id+'-'+viewport.width+'.png'});
  if(id==='adventure'){await page.getByLabel('Suasana',{exact:true}).selectOption('sore');await page.getByRole('button',{name:'Tampilkan objek',exact:true}).click();await body.evaluate(el=>el.scrollTop=0);await page.screenshot({path:'.qa/v2/visual/room-'+viewport.width+'.png'});}
  if(id==='world-map'){for(const scene of ['Pesisir Bawean','Kampus UNESA']){
    await page.locator('.os-window.active').getByRole('button',{name:new RegExp(scene)}).click();
    await page.locator('.outdoor-scene').waitFor();
    await page.waitForFunction(()=>document.querySelector('.outdoor-scene .scene-image').complete);
    await page.screenshot({path:'.qa/v2/visual/'+(scene.includes('Bawean')?'bawean':'unesa')+'-'+viewport.width+'.png'});
    await page.getByRole('button',{name:'Peta dunia',exact:true}).click();
  }}
 }
 await page.close();console.log('PASS visual capture '+viewport.width);
}
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
