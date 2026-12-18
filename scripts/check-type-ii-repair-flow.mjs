import assert from 'node:assert/strict';
const {chromium} = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const shotDir=process.env.KELVIN_FLOW_SHOTS;
try{
 for(const [width,zoom] of [[390,100],[320,200]]){
  const context=await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,
    colorScheme:width===390?'light':'dark',reducedMotion:'reduce'});
  try{
   const page=await context.newPage();page.setDefaultTimeout(8000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'});
   const dlg=n=>page.getByRole('dialog',{name:n,exact:true});
   const shot=async name=>{if(shotDir)await page.screenshot({path:`${shotDir}/${width}-${name}.png`});};
   await page.goto(origin);await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
   if(width===320){await context.setOffline(true);await page.reload();}
   await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
   await b(page,'Start basics').waitFor();await page.evaluate(()=>document.fonts.ready);await shot('path');
   await b(page,'Start basics').tap();const basics=dlg('Refrigeration basics');
   await b(basics,'Next: What heat changes').waitFor();await shot('basics');
   await b(basics,/^Close/).first().tap();await basics.waitFor({state:'hidden'});
   await b(page,'Study track').tap();await b(dlg('Study track'),'Type II').tap();
   const entry=b(page,/^Type II lesson .*Make the repair count/);await entry.tap();
   const lesson=dlg('Types I–III lessons');
   const ticket=lesson.getByRole('region',{name:'Service ticket',exact:true});
   const heading=ticket.getByRole('heading',{name:'Test passed',exact:true});
   await heading.waitFor();
   const choices=lesson.getByRole('group',{name:'Explore how to finish the job'});
   const rule=lesson.getByText(/The first test checks the fix/);
    await rule.waitFor();
    assert.ok(await rule.evaluate((el)=>Boolean(el.compareDocumentPosition(document.querySelector('[aria-label="Explore how to finish the job"]'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   assert.equal(await ticket.locator('[data-section-identity="equipment"]').count(),1);
   assert.equal(await choices.getByRole('button').count(),2);
   await shot('ticket');
   await b(choices,'Close ticket after the first test').tap();
   await lesson.getByRole('status').getByText('Keep the ticket open.',{exact:true}).waitFor();
   await shot('feedback-retry');
   await b(lesson,'Try the ticket again').press('Enter');
   await page.waitForFunction(()=>document.activeElement?.textContent==='Test passed');
   await b(choices,'Follow up and record the result').press('Enter');
   await lesson.getByRole('status').getByText('Right. Follow up.',{exact:true}).waitFor();
   assert.equal(await lesson.locator('[role=status].kelvin-success-panel').count(),1);
   await shot('feedback-success');
   const disclosure=b(lesson,'Who keeps the repair records?');
   await disclosure.press('Enter');const records=dlg('Who keeps the repair records?');
   await records.getByRole('heading',{name:'The owner or operator keeps them'}).waitFor();
   await shot('records');
   await b(records,/^Close/).first().tap();await records.waitFor({state:'hidden'});
   await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Who keeps the repair records?');
   await b(lesson,'Try a quick check').tap();await b(lesson,'Back to the explanation').waitFor();await shot('quick-check');
   await b(lesson,'Close Universal lessons').tap();await entry.tap();
   await b(lesson,'Back to the explanation').waitFor();await b(lesson,'Back to the explanation').tap();
   await ticket.getByText('Follow-up verification',{exact:true}).waitFor();
   assert.ok(await lesson.locator('div.kelvin-native-sheet-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   assert.deepEqual(errors,[]);
   console.log('PASS',width,zoom,'Path, Basics, Type II ticket, feedback, nested sheet, quick check, resume and Back');
  }finally{await context.close();}
 }
}finally{await browser.close();}
