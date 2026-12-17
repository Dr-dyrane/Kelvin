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
      const expected={'c3_2':4,'c8_1':4,'reel-gauge-side':4,'reel-melting-plateau':3,'reel-two-certifications':2,'reel-same-owner-or-sale':2,'reel-worksheet-two-pressure-zeros':5,'reel-worksheet-heat-transfer':3,'reel-worksheet-compression-and-boiling':2,'reel-worksheet-two-vessels':4,'reel-worksheet-temperature-scales':6,'reel-worksheet-heat-quantity':4,'reel-worksheet-heat-motion':2};
      for(const [id,count] of Object.entries(expected)) {
        const actual=out.find(r=>r.id===id);
        assert.equal(actual?.count,count,id);
        assert.deepEqual(actual.hits,[],id+' must clear the rail at '+w+'/'+zoom);
        const art=p.locator(`[data-reel-id="${id}"] .kelvin-study-vignette`).first();
        if(id==='c3_2') {
          assert.deepEqual(await art.locator('text').allTextContents(),['Core','Type II','Type II','card']);
          assert(await art.evaluate(svg=>{
            const outer=svg.getBoundingClientRect();
            const panels=[...svg.querySelectorAll('[data-certification-panel]')].map(x=>x.getBoundingClientRect());
            return Math.abs((outer.left+outer.right-panels[0].left-panels[2].right)/2)<1 &&
              [...svg.querySelectorAll('text')].every(x=>{const r=x.getBoundingClientRect();return r.left>=outer.left&&r.right<=outer.right&&r.bottom<=outer.bottom;});
          }), 'Credential diagram stays centered and labels fit');
        }
        if(id==='reel-same-owner-or-sale') assert.deepEqual(await art.locator('text').allTextContents(),['Reprocess','Verify purity']);
        assert(await art.evaluate(svg=>{
          const labels=[...svg.querySelectorAll('text')].map(el=>el.getBoundingClientRect());
          return labels.every((b,i)=>labels.slice(i+1).every(a=>b.right<a.left || a.right<b.left || b.bottom<a.top || a.bottom<b.top));
        }),id+' labels must not overlap');
      }
      assert.equal(out.length,69,'class feed keeps all learning cards');
      assert.deepEqual(out.filter(card=>card.hits.length),[],'No static art labels should touch their Reel controls');
      if(process.env.ART_CAPTURE) for (const id of Object.keys(expected)) {
        await p.locator(`[data-reel-id="${id}"] .kelvin-study-vignette`).first().screenshot({path:`/tmp/reel-art-${id}-${w}-${zoom}-${tint}.png`});
      }
      console.log(`PASS ${w}px ${zoom}%: all 69 Reel cards stay clear of the action rail`);
    } finally { await ctx.close() }
  }
} finally { await browser.close() }
