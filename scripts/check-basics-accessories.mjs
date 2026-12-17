import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try{
for(const width of [320,390]){
 const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
 const page=await context.newPage();page.setDefaultTimeout(6500);

 const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
 await page.goto(url);
 await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
 if (width === 320) { await context.setOffline(true); await page.reload(); }
 await page.addStyleTag({content: `html:root{--safe-top:47px;--safe-bottom:34px;${width===320?'font-size:200% !important;':''}}`});
 const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'}), dlg=n=>page.getByRole('dialog',{name:n,exact:true});
 const basics=dlg('Refrigeration basics');
 await b(page,'Start basics').tap();
 if (await b(basics, 'Start learning').isVisible()) await b(basics, 'Start learning').tap();
 const next=b(basics,'Next: What heat changes');
 await next.waitFor();
 const name='Optional parts of the cooling loop';
 await b(basics,name).press('Enter');
 const extra=dlg(name);
 await extra.getByText('Stores liquid leaving the condenser.').waitFor();
 await b(extra,'Suction accumulator').press('Enter');
 await extra.getByText('Holds back liquid on the return path to the compressor.').waitFor();
 await b(extra,'Sight glass').tap();
 await extra.getByRole('region',{name:'Worked sight glass example'}).waitFor();
 await b(extra,'Show bubbles').tap();
 await extra.getByText('Clear liquid',{exact:true}).waitFor();
 assert(await extra.locator('[data-kelvin-sheet-scroll]').evaluate(el=>el.scrollWidth <= el.clientWidth+1));
 await page.keyboard.press('Escape');
 await extra.waitFor({state:'hidden'});
 await page.waitForFunction(name=>document.activeElement?.textContent?.trim()===name,name);
 await next.tap();
 await b(basics,'Next: Work out the heat').waitFor();
 await b(basics,/^Close/).tap();
 await basics.waitFor({state:'hidden'});
 await page.reload();
 await b(page,/Continue basics/i).tap();
 await b(basics,'Next: Work out the heat').waitFor();
 console.log('PASS', width, 'Basics optional equipment, exact sight glass, Back and saved lesson');
 await context.close();
}
}finally{await browser.close();}
