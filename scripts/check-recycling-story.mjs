import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for (const [width, zoom, contrast] of [[320, 200, true], [390, 100, false], [320, 150, false]]) {
    const context = await browser.newContext({viewport:{width,height:width===320?640:830},
      isMobile:true,hasTouch:true,colorScheme:zoom===150?'light':'dark',reducedMotion:'reduce'});
    try {
      if(contrast) await context.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page=await context.newPage();
      page.setDefaultTimeout(8000);
      const view=name=>page.getByRole('dialog',{name,exact:true});
      const button=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(zoom===200){ await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
      await button(page,'Study options').tap();
      await button(view('Study options'),/^Diagrams and stories/).tap();
      await button(view('Diagrams and stories'),'All stories').tap();
      await button(view('All stories'),/^The Three R’s/).tap();
      const story=view('The Three R’s');
      const next=button(story,'Next card');
      if(contrast) await next.press('Enter'); else await next.tap();
      await story.getByRole('heading',{name:'Clean it for the same owner',exact:true}).waitFor();
      const art=story.getByRole('img',{name:/filter-drier.*same owner/});
      const drawing=art.locator('[data-recycling-preview]');
      assert.deepEqual(await drawing.locator('text').allTextContents(),['Remove','oil','Filter','& dry','Same','owner']);
      await page.evaluate(()=>document.fonts.ready);
      assert(await drawing.evaluate(g=>{
        const box=g.closest('svg').getBoundingClientRect();
        const panels=[...g.querySelectorAll('[data-recycling-panel]')].map(el=>el.getBoundingClientRect());
        const labels=[...g.querySelectorAll('text')].map(el=>el.getBoundingClientRect());
        return Math.abs((panels[0].left+panels[2].right-box.left-box.right)/2)<1 &&
          labels.every((t,i)=>t.left>=box.left&&t.right<=box.right&&t.top>=box.top&&t.bottom<=box.bottom&&
            labels.slice(i+1).every(a=>a.left>=t.right||a.right<=t.left||a.top>=t.bottom||a.bottom<=t.top));
      }), 'Three panels must center and all labels must clear one another');
      assert(await art.evaluate(svg=>{
        const scroll=svg.closest('.kelvin-story-scroll').getBoundingClientRect();
        const box=svg.getBoundingClientRect();
        const footer=svg.closest('dialog').querySelector('.kelvin-story-footer');
        const controls=[...footer.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
        return box.top>=scroll.top-1&&box.bottom<=scroll.bottom+1 &&
          controls.every(c=>c.width>=44&&c.height>=44) &&
          controls[0].right<controls[1].left&&controls[1].right<controls[2].left;
      }), 'Artwork fits the initial story viewport and footer controls remain separate');
      if(process.env.ART_CAPTURE) await art.screenshot({path:`/tmp/kelvin-recycling-${width}-${zoom}.png`});
      if(contrast) await button(story,'Quick check').press('Enter'); else await button(story,'Quick check').tap();
      await button(story,'Reveal answer').tap();
      await story.getByText('Recycle. The owner is the same.',{exact:true}).waitFor();
      await button(story,'Back to card').tap();
      await art.waitFor();
      await button(story,'Close story').tap();
      await story.waitFor({state:'hidden'});
      assert.deepEqual(errors,[]);
      console.log(`PASS recycling story ${width}px at ${zoom}%${contrast?' Contrast offline':''}`);
    } finally {await context.close();}
  }
} finally {await browser.close();}
