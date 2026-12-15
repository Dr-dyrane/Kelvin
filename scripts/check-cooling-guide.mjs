import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try{
for(const width of [320,390]){
 const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
 const page=await context.newPage();page.setDefaultTimeout(6500);
 if (process.env.TINT) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', '"tinted"'));
 await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}`});
 const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'}), dlg=(n)=>page.getByRole('dialog',{name:n,exact:typeof n==='string'});
 const ask=b(page,'Ask Kelvin'), guide=dlg('Kelvin Guide'), basics=dlg('Refrigeration basics');
 await page.evaluate(()=>document.fonts.ready);
 for (const action of [b(page, 'Start basics'), ask]) {
  const geometry = await action.evaluate(el => {
   const r = el.getBoundingClientRect();
   const dock = document.querySelector('.kelvin-mobile-dock').getBoundingClientRect();
   return { label: el.textContent.trim(), top: r.top, height: r.height, bottom: r.bottom, dockTop: dock.top,
    hittable: el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) };
  });
  assert(geometry.top >= 0 && geometry.height >= 44 && geometry.bottom <= geometry.dockTop + 1 && geometry.hittable,
   'Both first-visit actions should be reachable above the dock: ' + JSON.stringify(geometry));
 }
 if (process.env.TAG) await page.screenshot({path:`/tmp/kelvin-coach-path-${width}-${process.env.TAG||'base'}.png`});
 await ask.tap();const input=guide.getByRole('textbox',{name:'Ask Kelvin'});
 await input.fill('Where does heat go?');await input.press('Enter');
 const reply=guide.getByRole('heading', {name:'Cooling moves heat outdoors', exact:true});
 await reply.waitFor();
 await page.waitForFunction(()=>document.activeElement?.textContent==='Cooling moves heat outdoors');
 if (process.env.TAG) await page.screenshot({path:`/tmp/kelvin-coach-${width}-${process.env.TAG||'base'}.png`});
 {
  await b(guide,'Open Refrigeration Basics').tap();
  await b(basics,'Next: What heat changes').waitFor();
  assert.equal(await b(basics,'Start learning').count(),0);
  await b(basics,'Next: What heat changes').tap();
  const savedStep = b(basics,'Next: Work out the heat');
  await savedStep.waitFor();
  await b(basics,/^Close/).tap();await basics.waitFor({state:'detached'});
  await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Ask Kelvin');
  await ask.tap();await guide.getByRole('heading',{name:'Welcome back'}).waitFor();
  await input.fill('How does an AC work?');await input.press('Enter');
  await b(guide,'Continue Refrigeration Basics').tap();
  await savedStep.waitFor();assert.equal(await b(basics,'Start learning').count(),0);
  console.log('PASS', width, 'Path → Ask Kelvin → cooling diagram → saved step');
 }
 await context.close();
}
}finally{await browser.close();}
