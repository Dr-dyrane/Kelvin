import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try {
 for (const width of [320,390]) {
  const ctx=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
  const page=await ctx.newPage(); page.setDefaultTimeout(6000);
  if(process.env.TINT) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
  await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
  await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:150% !important;':''}}`});
  const dialog=n=>page.getByRole('dialog',{name:n,exact:true});
  const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'});
  const study=dialog('My Study'), menu=dialog('Study menu');
  const region=page.getByRole('region',{name:'Saved reels',exact:true});
  const all=page.getByRole('region',{name:'Reels',exact:true});
  const openStudy=async()=>{await b(page,'Study menu').tap();await b(menu,/^My Study/).tap();await study.waitFor();};
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('kelvin_saved_v41')||'[]'));
  await openStudy();await b(study,/^Saved reels/).press('Enter');
  const empty=region.getByRole('heading',{name:'No saved reels yet'});
  await empty.waitFor(); await study.waitFor({state:'detached'});
  const browse=b(region,'Browse all reels');
  const pos=await browse.boundingBox();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Saved reels');
  assert(pos && pos.y + pos.height < (width===320?640:830));
  await page.keyboard.press('Tab');
  assert.ok(await browse.evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Enter');
  const save=b(all,'Save reel').first();
  await save.tap();
  const record=await saved();assert.equal(record.length,1);
  await openStudy();await b(study,/^Saved reels/).tap();await empty.waitFor({state:'detached'});
  const unsave=b(region,'Unsave reel');await unsave.waitFor();
  await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Saved reels');
  assert.equal(await region.getByRole('article').count(),1);
  assert.deepEqual(await saved(),record);
  await openStudy();await b(study,'Back to Study menu').tap();await menu.waitFor();
  await b(menu,/^Close/).tap();await menu.waitFor({state:'detached'});
  await unsave.tap();await empty.waitFor();
  await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Browse all reels');
  assert.deepEqual(await saved(),[]);
  console.log('PASS',width,'empty, browse, save, reopen Study, saved filter, unsave/focus');
  await ctx.close();
 }
} finally {await browser.close()}
