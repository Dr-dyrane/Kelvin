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
      await button(page,'Cycle, chart & gauges').tap();
      const guide = page.getByRole('dialog',{name:'From loop to gauges',exact:true});
      await button(guide,'P/T').tap();
      await guide.getByText(/rounds the example to 133 psig.*133.1 psig.*45°F/).waitFor();
      await button(guide,'Gauges').tap();
      const drawing = guide.getByRole('group',{name:/Illustrative manifold/});
      await drawing.waitFor();
      await guide.getByText(/blue compound gauge on the left.*in. Hg/).waitFor();
      await button(drawing,/Red high-side gauge/).press('Enter');
      await guide.getByText(/red gauge on the right.*discharge.*not a safe operating limit/).waitFor();
      await button(drawing,/Yellow service hose/).press('Enter');
      await guide.getByText(/matching service ports.*recovery, evacuation, or charging/).waitFor();
      await button(drawing,/Clamp-on probes/).press('Enter');
      await guide.getByText(/Digital manifold probes.*superheat.*subcooling/).waitFor();
      await guide.getByText(/pressure-rated.*low-loss.*good-faith recovery or recycling/).waitFor();
      await guide.getByText(/Evacuation level.*psig, in. Hg, or mm Hg.*microns/).waitFor();
      await button(guide,'Check yourself').scrollIntoViewIfNeeded();
      assert(await guide.evaluate(el=>{
        const pane=el.querySelector('[data-kelvin-sheet-scroll]');
        return pane.scrollWidth<=pane.clientWidth+1;
      }));
      await button(guide,/^Close/).tap();
      await guide.waitFor({state:'hidden'});
      console.log('PASS',width,zoom+'%','page 4 chart rounding, all manifold cues, and safety/units before practice');
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
