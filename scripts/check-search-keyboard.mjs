import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try {
for (const [width,height,kbd,scheme,zoom,offline] of [[320,640,325,'light',150,false],[320,640,325,'dark',200,true],[390,830,457,'dark',100,false]]) {
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,colorScheme:scheme,reducedMotion:width===320?'reduce':'no-preference'});
 const page=await context.newPage();page.setDefaultTimeout(7000);
 await page.addInitScript(()=>{const fake=new EventTarget();fake.scale=1;fake.height=innerHeight;fake.offsetTop=0;
 Object.defineProperty(window,'visualViewport',{value:fake});window.keyViewport=(h,y=0)=>{fake.height=h;fake.offsetTop=y;fake.dispatchEvent(new Event('resize'));};});
 await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
 if(offline) {
   await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
   await context.setOffline(true);
   await page.reload();
 }
 await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important;}`});
 const btn=(s,n)=>s.getByRole('button',{name:n,exact:true}),open=btn(page,'Search Kelvin');
 const search=page.getByRole('dialog',{name:'Search Kelvin',exact:true}),field=search.getByRole('searchbox');
 await open.focus();await open.press('Enter');await field.waitFor();
 assert(await field.evaluate(e=>document.activeElement===e));
 await page.evaluate(h=>window.keyViewport(h),kbd);
 await page.waitForFunction(h=>document.querySelector('.kelvin-search-sheet')?.style.getPropertyValue('--kelvin-search-height')===h+'px',kbd);
 await btn(search,'Gases').tap();await field.fill('no-such-kelvin-topic');await search.getByText('No matches',{exact:true}).waitFor();
 const rect=await search.boundingBox();assert(rect.y>=46&&rect.y+rect.height<=kbd+1,JSON.stringify(rect));
 if(process.env.TAG) await page.screenshot({path:'/tmp/kelvin-search-'+width+'.png'});
 const reset=btn(search,'Reset');
 const intersects=await reset.evaluate(el=>{const r=el.getBoundingClientRect(), box=el.closest('.kelvin-choice-sheet-body').getBoundingClientRect();return r.top>=box.top && r.bottom<=box.bottom;});
 assert(intersects,'Reset should be visible above the simulated keyboard');
 const target = await reset.boundingBox();
 assert(target.width>=44 && target.height>=44 && target.y+target.height<=kbd+1);
 assert(await reset.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
 const input = await field.boundingBox();
 assert(input.height>=44 && input.y+input.height<=kbd+1);
 const filters=search.getByRole('group',{name:'Search categories'});
 assert(await filters.evaluate(e=>{ const h=e.closest('.kelvin-choice-sheet-header').getBoundingClientRect();return [...e.children].every(b=>{const r=b.getBoundingClientRect();return r.width>=44 && r.height>=44 && r.bottom<=h.bottom+1;});}),'Every filter must fit in the header with a 44px target');
 await reset.tap();assert.equal(await field.inputValue(),'');assert.equal(await btn(search,'All').getAttribute('aria-pressed'),'true');
 await field.fill('R-32');await search.getByRole('list',{name:'Search results'}).waitFor();
 await field.press('Enter');assert(await field.evaluate(e=>document.activeElement!==e));
 await page.evaluate(h=>window.keyViewport(h),height);
 await page.waitForFunction(h=>document.querySelector('.kelvin-search-sheet')?.style.getPropertyValue('--kelvin-search-height')===h+'px',height);
 await field.focus();await page.evaluate(h=>window.keyViewport(h),kbd);
 if(width===320)await field.press('Escape');else await btn(search,'Close search').tap();
 await search.waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Search Kelvin');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 console.log('PASS',width,scheme,zoom+'%',offline?'offline':'online','Search keyboard viewport, recovery, dismiss and focus');await context.close();
}
}finally{await browser.close();}
