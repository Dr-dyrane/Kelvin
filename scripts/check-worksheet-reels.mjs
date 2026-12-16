import assert from 'node:assert/strict';
import { WORKSHEET_REEL_IDS } from '../src/worksheetReelIds.js';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b = (scope, name) => scope.getByRole('button',{name,exact:typeof name === 'string'});
try {
  for(const width of [320,390]){
    const narrow=width===320;
    const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:narrow?'light':'dark'});
    try {
      await context.addInitScript(({ narrow })=>{
        Object.defineProperty(navigator,'share',{ configurable:true, value: async params => { window.sharedReel=params; } });
        if(!narrow) localStorage.setItem('kelvin_tab_v41',JSON.stringify('reel'));
      },{narrow});
      const page=await context.newPage();page.setDefaultTimeout(8000);
      await page.goto(origin+'/?reels=worksheet');
      const feed=page.getByRole('region',{name:'Class worksheet reels',exact:true});
      await feed.waitFor();
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
      const cards=feed.locator('article[data-reel-id]');
      assert.deepEqual(await cards.evaluateAll(items=>items.map(e=>e.dataset.reelId)),WORKSHEET_REEL_IDS);
      if(narrow) await context.setOffline(true);
      const id=narrow?'reel-worksheet-r22-absolute':'reel-worksheet-r22-class-estimate';
      await page.goto(origin+'/?reel='+id);
      const card=feed.locator('[data-reel-id="'+id+'"]');
      await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,id);
      await b(card,'Share reel').tap();
      const shared=await page.evaluate(()=>window.sharedReel);
      assert.equal(shared.url,origin+'/?reel='+id);
      await b(card,'Check yourself').tap();
      await b(card,narrow?'98.8 psia':'No; use the model procedure and take measurements').tap();
      await card.getByRole('status').filter({hasText:'That’s right.'}).waitFor();
      await b(card,'Back to reel').tap();
      assert.ok(await b(card,'Share reel').isVisible());
      const vessel='reel-worksheet-two-vessels';
      await page.goto(origin+'/?reel='+vessel);
      const vesselCard=feed.locator('[data-reel-id="'+vessel+'"]');
      await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,vessel);
      assert.ok(await vesselCard.getByText('Liquid line',{exact:true}).count());
      await b(vesselCard,'Diagram').tap();
      const dialog=page.getByRole('dialog',{name:'Trace the two lines',exact:true});
      await dialog.getByRole('list',{name:'Liquid line order'}).getByText('Metering device').waitFor();
      const accumulator=b(dialog,'Suction accumulator');
      if(narrow) await accumulator.press('Enter'); else await accumulator.tap();
      const route=dialog.getByRole('list',{name:'Suction line order'});
      assert.deepEqual(await route.getByRole('listitem').allTextContents().then(values=>values.map(s=>s.replace('↓',''))),['Evaporator','Suction accumulator','Compressor']);
      assert.equal(await accumulator.getAttribute('aria-pressed'),'true');
      await b(dialog,/^Close/).first().tap();
      await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Diagram');
      const condenser='reel-worksheet-high-head';
      await page.goto(origin+'/?reel='+condenser);
      const condenserCard=feed.locator('[data-reel-id="'+condenser+'"]');
      await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,condenser);
      assert.equal(await condenserCard.getByText('Entering air',{exact:true}).count(),1);
      assert.equal(await condenserCard.getByText('Leaving air',{exact:true}).count(),1);
      await b(condenserCard,'Diagram').tap();
      const airflow=page.getByRole('dialog',{name:'Where to read outdoor air',exact:true});
      await airflow.getByText(/Outdoor ambient is measured in the air entering/).waitFor();
      const leaving=b(airflow,'Leaving air');
      if(narrow) await leaving.press('Enter'); else await leaving.tap();
      await airflow.getByText(/Its temperature is not outdoor ambient/).waitFor();
      assert.equal(await leaving.getAttribute('aria-pressed'),'true');
      await b(airflow,/^Close/).first().tap();
      await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Diagram');
      if(narrow) await context.setOffline(false);
      console.log('PASS',width,'15-card set, direct share landing, answer feedback',narrow?'after offline reopening':'from saved Reels tab');
    } finally {await context.close();}
  }
} finally {await browser.close();}
