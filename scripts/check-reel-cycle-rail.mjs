const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
import assert from 'node:assert/strict';
const exe=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(exe ? {executablePath:exe,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
  for(const [w,h,scheme,zoom,tint] of [[320,640,'light',150,false],[390,830,'dark',100,false],[320,640,'dark',150,true],[320,830,'light',200,false]]){
    const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,colorScheme:scheme,reducedMotion:'reduce'});
    try{
      if(tint) await ctx.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const p=await ctx.newPage(); await p.goto(origin+'/?reels=1');
      await p.addStyleTag({content:`html:root{font-size:${zoom}% !important;--safe-top:47px;--safe-bottom:34px}`});
      const articles=p.locator('.kelvin-reel-scroll article[data-reel-id]');
      await articles.first().waitFor();
      await p.evaluate(()=>document.fonts.ready);
      const out=await articles.evaluateAll(all=>all.map(a=>{
        const labels=[...a.querySelectorAll('.kelvin-study-vignette text, .kelvin-canvas-art svg text')];
        const actions=[...a.querySelectorAll('.kelvin-reel-card-actions button svg')].map(i=>i.getBoundingClientRect());
        const hits=labels.filter(e=>{const t=e.getBoundingClientRect();return t.height>0&&actions.some(i=>i.height>0&&t.right+1>i.left&&i.right>t.left&&t.bottom>i.top&&i.bottom>t.top)}).map(e=>e.textContent);
        return {id:a.dataset.reelId,count:labels.length,hits};
      }));
      const cycleIds=['c5_1','reel-compressor-inlet','reel-heat-uphill','reel-cooling-rate'];
      const cycles=out.filter(result=>cycleIds.includes(result.id));
      assert.equal(cycles.length,cycleIds.length);
      for(const cycle of cycles) {
        assert.equal(cycle.count,6,cycle.id);
        assert.deepEqual(cycle.hits,[],cycle.id+' must clear the rail');
        const art=p.locator(`[data-reel-id="${cycle.id}"] svg:has([data-cooling-loop-preview])`);
        assert(await art.evaluate(svg=>{
          const labels=[...svg.querySelectorAll('text')].map(el=>el.getBoundingClientRect());
          return labels.every((b,i)=>labels.slice(i+1).every(a=>b.right<a.left || a.right<b.left || b.bottom<a.top || a.bottom<b.top));
        }),cycle.id+' labels must not overlap');
      }
      if(process.env.ART_CAPTURE){
        const art=p.locator('[data-reel-id="c5_1"] svg:has([data-cooling-loop-preview])');
        await art.screenshot({path:`/tmp/reel-cycle-${w}-${zoom}-${tint}.png`});
      }
      console.log(`PASS ${w}px ${zoom}%: four cycle cards preserve six labels and clear the action rail`);
    } finally { await ctx.close() }
  }
} finally { await browser.close() }
