import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try {
  for(const [width,zoom,offline] of [[320,200,true],[390,100,false]]) {
    const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,reducedMotion:width===320?'reduce':'no-preference',colorScheme:width===320?'light':'dark'});
    try {
      if(offline) await context.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      if(process.env.KELVIN_VAC_EXAM) await context.addInitScript(()=>localStorage.setItem('kelvin_lens_v41','"exam"'));
      const page=await context.newPage();page.setDefaultTimeout(7000);
      await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
      if(offline){await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
      const button=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      await page.locator('#kelvin-path-lab').tap();
      const lab=page.locator('main[data-kelvin-tab="lab"]');
      await button(lab,'Choose a lab').tap();
      const picker=page.getByRole('dialog',{name:'Choose a lab'});
      await button(picker,/^Moisture or leak/).tap();
      await picker.waitFor({state:'hidden'});
      const simulator=lab.getByRole('region',{name:'Standing vacuum simulator'});
      const valve=button(simulator,'Close isolation valve');
      await valve.waitFor();
      await page.evaluate(()=>document.fonts.ready);
      const bounds=await valve.evaluate(e=>{
        const r=e.getBoundingClientRect(),dock=document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect();
        const start=e.closest('section').firstElementChild.getBoundingClientRect();
        return {top:r.top,bottom:r.bottom,width:r.width,height:r.height,dock:dock.top,cue:[start.top,start.bottom],scrollY};
      });
      console.log(width,bounds);
      assert(bounds.top>=47&&bounds.bottom<=bounds.dock+1&&bounds.width>=44&&bounds.height>=44);
      assert(await valve.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
      await valve.tap();
      const point=simulator.locator('[data-vacuum-trace-point]');
      await simulator.getByText('Valve closed · Watch the line').waitFor();
      await page.waitForFunction(()=>Number(document.querySelector('[data-vacuum-trace-point]')?.getAttribute('cx'))>52);
      const close=button(simulator,'Open isolation valve and reset');
      await close.press('Enter');
      await simulator.getByText('Ready to trace').waitFor();
      assert.equal(await point.getAttribute('cx'),'51');
      assert(await valve.evaluate(e=>document.activeElement===e));
      console.log('PASS',width,'reachable valve, real touch, live trace, keyboard reset',offline?'offline':'online');
    }finally{await context.close();}
  }
}finally{await browser.close();}
