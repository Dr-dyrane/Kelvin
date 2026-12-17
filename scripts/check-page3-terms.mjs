import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const button = (scope, name) => scope.getByRole('button', { name, exact:typeof name === 'string' });
try {
  for (const [width,zoom] of [[320,200],[390,100]]) {
    const context = await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      await page.addInitScript(() => localStorage.setItem('kelvin_lens_v41', JSON.stringify('simple')));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if (width === 320) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{font-size:${zoom}% !important}`});
      const opener = button(page,'Cycle, chart & gauges');
      await opener.tap();
      const guide = page.getByRole('dialog',{name:'From loop to gauges',exact:true});
      const drawing = guide.getByRole('group',{name:/Vapor-compression loop/});
      await drawing.waitFor();
      await drawing.getByRole('button',{name:/Compressor/i}).press('Enter');
      await guide.getByText(/cool, low-pressure vapor.*hot, high-pressure vapor/).waitFor();
      await drawing.getByRole('button',{name:/Condenser/i}).press('Enter');
      await guide.getByText(/desuperheating.*saturation temperature is subcooling/).waitFor();
      await drawing.getByRole('button',{name:/Metering device/i}).press('Enter');
      await guide.getByText(/flash gas.*cools to the new, lower saturation temperature/).waitFor();
      await drawing.getByRole('button',{name:/Evaporator/i}).press('Enter');
      await guide.getByText(/mix of liquid and vapor enters at saturation.*superheat/).waitFor();
      await guide.getByText(/superheated vapor returns through the suction line/).waitFor();
      await button(guide,'P/T').tap();
      await guide.getByText(/its saturation temperature, where liquid and vapor coexist/).waitFor();
      await button(guide,'Open full P/T table').tap();
      const table = page.getByRole('dialog',{name:'Full P/T table',exact:true});
      await table.getByText('133.1', {exact:true}).first().waitFor();
      assert(await table.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await button(table,/^Close/).tap();
      await table.waitFor({state:'hidden'});
      await button(page,'Ask Kelvin').tap();
      const ask = page.getByRole('dialog',{name:'Kelvin Guide',exact:true});
      const composer = ask.getByRole('textbox',{name:'Ask Kelvin'});
      await composer.fill('How do I use the T/P chart?');
      await composer.press('Enter');
      const card = ask.getByRole('region',{name:'R-32 pressure and temperature'});
      await card.getByText(/At saturation, liquid and vapor coexist/).waitFor();
      assert.equal(await card.getByRole('slider').getAttribute('aria-valuetext'),'133.1 psig, 45 degrees Fahrenheit saturation temperature');
      console.log('PASS',width,zoom+'%','Learn terminology, Figure 2, and Ask alias');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
