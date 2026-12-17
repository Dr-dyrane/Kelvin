import assert from 'node:assert/strict';
import { REFRIGERANTS } from "../src/refrigerants.js";
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
try {
  for(const [width,zoom] of [[320,200],[390,100]]) {
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},hasTouch:true,isMobile:true,
      reducedMotion:narrow?'reduce':'no-preference',colorScheme:'dark'});
    try {
      const page=await context.newPage(); page.setDefaultTimeout(6500);
      if(narrow) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      await page.goto(origin);
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      if(narrow){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
      await b(page,'Chart').tap();
      const chart=page.locator('main[data-kelvin-tab="chart"]');
      const field=chart.getByRole('textbox',{name:'Find a cooling gas'});
      await field.tap();
      await field.fill('CO2');
      await b(chart,/^Details for R-744,/).waitFor();
      const clear=b(chart,'Clear search'),filter=b(chart,'Filter gases');
      for(const [target,minWidth] of [[field,88],[clear,44],[filter,44]]) {
        const r=await target.boundingBox();
        assert(r.width>=minWidth && r.height>=44,JSON.stringify(r));
      }
      assert(await field.evaluate(e=>document.activeElement===e),'Changing the query keeps edit focus');
      await field.fill('r22');
      const result=b(chart,/^Details for R-22,/);
      await result.tap();
      const detail=page.getByRole('dialog',{name:'R-22',exact:true});
      await detail.waitFor();
      await b(detail,/^Close/).tap();
      await detail.waitFor({state:'hidden'});
      await page.waitForFunction(()=>document.activeElement?.id==='chart-gas-R-22');
      assert.equal(await field.inputValue(),'r22');
      await clear.tap();
      assert.equal(await field.inputValue(),'');
      assert(await field.evaluate(e=>document.activeElement===e),'Clear returns focus to the input');
      await field.fill('not-a-gas');
      await b(chart,'Reset search and filter').tap();
      assert.equal(await field.inputValue(),'');
      assert(await field.evaluate(e=>document.activeElement===e),'Empty-state recovery returns focus');
      assert.equal(await chart.getByRole('list',{name:'Refrigerant results'}).getByRole('listitem').count(),REFRIGERANTS.length);
      await field.fill('r448a');
      await b(chart,/^Details for R-448A,/).tap();
      await page.getByRole('dialog',{name:'R-448A',exact:true}).waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      console.log('PASS',width,zoom+'%','live edits, Clear, R-22 sheet return, and no-result recovery',narrow?'offline':'online');
    } finally {await context.close();}
  }
} finally {await browser.close();}
