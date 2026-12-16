import assert from 'node:assert/strict';
import { BOILING_POINT_REFERENCE } from '../src/studySupplements.js';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b=(scope,name)=>scope.getByRole('button',{name,exact:true});
try {
  for(const [width, zoom] of [[320,200],[390,100]]) {
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,
      colorScheme:'dark',reducedMotion:narrow?'reduce':'no-preference'});
    try {
      const page=await context.newPage();
      page.setDefaultTimeout(8000);
      if(narrow) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      await page.goto(origin);
      if(narrow) {
        await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:20000});
        await context.setOffline(true);
        await page.reload();
      }
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
      await b(page,'Chart').tap();
      const guide=b(page,'Chart guide');
      await guide.tap();
      const view=page.getByRole('dialog',{name:'How to read the chart',exact:true});
      const boiling=b(view,'Normal boiling points');
      await boiling.scrollIntoViewIfNeeded();
      const body=()=>view.locator('[data-kelvin-sheet-scroll]').evaluate(e=>e.scrollTop);
      const position=await body();
      await boiling.tap();
      const overlay=page.getByRole('dialog',{name:'Normal boiling points',exact:true});
      const table=overlay.getByRole('table',{name:'Normal boiling points at atmospheric pressure'});
      await table.waitFor();
      const box=await table.evaluate(e=>{const x=e.closest('[data-kelvin-sheet-scroll]');return [x.clientWidth,x.scrollWidth, e.getBoundingClientRect().width];});
      console.log(width,zoom,'sheet client, scroll and table widths',box);
      assert(box[1] <= box[0]+1,'Boiling point sheet must not overflow horizontally');
      assert.equal(await table.getByRole('row').count(),BOILING_POINT_REFERENCE.length+1);
      assert.deepEqual(await table.locator('tbody tr').evaluateAll(rows=>rows.map(r=>
        [...r.querySelectorAll('th,td')].map(c=>c.textContent))),BOILING_POINT_REFERENCE.map(row=>row.map(String)));
      const heading=overlay.getByRole('heading',{name:'Normal boiling points',exact:true});
      await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Normal boiling points'&&document.activeElement?.matches('h2'));
      await b(overlay,'Back to chart guide').tap();
      await page.waitForFunction(()=>document.activeElement?.matches('button')&&document.activeElement?.textContent.trim()==='Normal boiling points');
      assert(Math.abs(await body() - position) <= 2,'Back restores the guide reading position');
      await boiling.press('Enter');
      await heading.waitFor();
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>document.activeElement?.matches('button')&&document.activeElement?.textContent.trim()==='Normal boiling points');
      await page.keyboard.press('Escape');
      await view.waitFor({state:'hidden'});
      assert(await guide.evaluate(e=>document.activeElement===e),'Closing guide restores its launcher');
      console.log('PASS',width,zoom+'%','all boiling values, back, Escape and exact focus return',narrow?'offline':'online');
    } finally {await context.close();}
  }
}finally{await browser.close();}
