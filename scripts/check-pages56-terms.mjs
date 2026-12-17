import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button = (scope, name) => scope.getByRole('button',{name,exact:typeof name==='string'});
try {
  for (const [width,zoom,lens] of [[320,200,'exam'], [390,100,'simple']]) {
    const context = await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      if (lens==='simple') await page.addInitScript(()=>localStorage.setItem('kelvin_lens_v41',JSON.stringify('simple')));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important}`});
      await button(page,/^Chapter 9:/).first().tap();
      await button(page.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
      const oz=page.getByRole('dialog',{name:/^Chapter 9:/});
      await button(oz,'Why ozone matters').tap();
      await page.getByText(/increasing the risk of skin cancer and cataracts/).waitFor();
      await button(page.getByRole('dialog',{name:'Why ozone matters',exact:true}),/^Close/).tap();
      await button(oz,'Compare two gases').tap();
      await oz.getByText(/ODP.*R-11.*GWP.*carbon dioxide.*time horizon/i).waitFor();
      await button(oz,'Save and close').tap();
      await oz.waitFor({state:'hidden'});
      await button(page,/^Chapter 10:/).first().tap();
      await button(page.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
      const safety=page.getByRole('dialog',{name:/^Chapter 10:/});
      await button(safety,'Compare codes').tap();
      await safety.getByText(/2L is a class 2 subgroup.*10 cm\/s/).waitFor();
      await button(safety,'Save and close').tap();
      await safety.waitFor({state:'hidden'});
      await button(page,'Lab').tap();
      await button(page,'Choose a lab').tap();
      const choose=page.getByRole('dialog',{name:'Choose a lab'});
      await button(choose,lens==='exam'?/^Ozone & ASHRAE/:/^Earth’s shield/).tap();
      const lab=page.getByRole('region',{name:'Ozone and refrigerant safety'});
      await button(lab,/^Step 2:/).press('Enter');
      await lab.getByText(/chlorine monoxide/i).first().waitFor();
      await button(lab,/^Step 3:/).press('Enter');
      await lab.getByText(/free oxygen atom|oxygen atom reacts/i).first().waitFor();
      await button(lab,lens==='exam'?'ASHRAE 34':'Read a safety label').tap();
      await button(lab,/^A2L, /).tap();
      await lab.getByText(/at most 10 cm\/s at 23°C and 101.3 kPa/).waitFor();
      assert(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      console.log('PASS',width,zoom+'%',lens,'Chapter 9/10 entries, ozone reactions, safety cutoff');
    } finally {await context.close();}
  }
} finally {await browser.close();}
