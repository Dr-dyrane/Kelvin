import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const samples = [
  ['c5_1','Heat takes a ride',6],
  ['c8_1','One tiny puff',4],
  ['c8_2','See what’s left',5],
];

async function checkShortSwipes(context,page) {
  const cdp=await context.newCDPSession(page);
  const check=async(id,points)=>{
    for (const [i,y] of points.entries()) {
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:145,y,id:1}]});
      await new Promise(resolve=>setTimeout(resolve,30));
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    // Wait for the incoming card's artwork and action, not for a timer.
    await page.waitForFunction(id=>{
      const stop=document.querySelector(`[data-reel-id="${id}"]`);
      const feed=stop?.closest('.kelvin-reel-scroll');
      const dock=document.querySelector('.kelvin-mobile-dock');
      const action=stop?.querySelector('.kelvin-reel-primary');
      if (!feed || !action || !dock) return false;
      const style=getComputedStyle(feed);
      const reading=feed.getBoundingClientRect().top+Math.max(parseFloat(style.scrollPaddingTop)||0,
        parseFloat(style.getPropertyValue('--kelvin-reel-content-inset'))||0);
      return Math.abs(stop.getBoundingClientRect().top-reading)<=2
        && action.getBoundingClientRect().bottom<dock.getBoundingClientRect().top-4;
    },id);
  };
  try {
    await check('c8_1',[325,355,380,412,435]);
    await check('c8_2',[435,409,382,355,325]);
  } finally { await cdp.detach(); }
}

try {
  for (const [width,height,zoom,contrast] of [[393,852,100,false],[320,640,150,true],[320,830,200,false]]) {
    const context = await browser.newContext({
      viewport:{width,height}, isMobile:true, hasTouch:true,
      colorScheme:contrast?'light':'dark', reducedMotion:width===320?'reduce':'no-preference',
    });
    try {
      if (contrast) await context.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      const page = await context.newPage();
      page.setDefaultTimeout(8500);
      for (const [id,title,count] of samples) {
        await page.goto(origin+'/?reels=1');
        await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
        if (width===320) await context.setOffline(true);
        await page.addStyleTag({content:`html:root{--safe-top:${width===393?59:47}px;--safe-bottom:34px;font-size:${zoom}% !important}`});
        await page.evaluate(()=>document.fonts.ready);
        const search=page.getByRole('dialog',{name:'Search Kelvin',exact:true});
        await page.getByRole('button',{name:'Search Kelvin',exact:true}).tap();
        await search.getByRole('button',{name:'All',exact:true}).tap();
        await search.getByRole('searchbox').fill(title);
        await search.getByRole('button',{name:new RegExp(title)}).first().tap();
        await search.waitFor({state:'hidden'});
        await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,id);
        const card=page.locator(`[data-reel-id="${id}"]`);
        const art=card.locator('svg:has([data-reel-centered-drawing])');
        await art.waitFor();
        const metrics=await art.evaluate(svg=>{
          const drawing=svg.querySelector('[data-reel-centered-drawing]');
          const object=drawing.querySelector('[data-reel-object]').getBoundingClientRect();
          const card=svg.closest('article');
          const frame=card.getBoundingClientRect();
          const center=frame.left+frame.width/2;
          const rail=[...card.querySelectorAll('.kelvin-reel-card-actions button svg')].map(el=>el.getBoundingClientRect());
          const labels=[...drawing.querySelectorAll('text')].map(el=>el.getBoundingClientRect());
          const arrows=[...drawing.querySelectorAll('[data-reel-heat-arrow],[data-reel-heat-clearance]')].map(el=>el.getBoundingClientRect());
          const overlaps=(a,b,gap=0)=>a.right+gap>b.left&&b.right+gap>a.left&&a.bottom+gap>b.top&&b.bottom+gap>a.top;
          return {labels:labels.length, center:object.left+object.width/2-center,
            extent:object.width/frame.width, labelRatio:Math.max(...labels.map(r=>r.height))/object.height, railClash:[...labels,...arrows].some(a=>rail.some(b=>overlaps(a,b,1))),
            collisions:labels.some((a,i)=>labels.slice(i+1).some(b=>overlaps(a,b,1))||arrows.some(b=>overlaps(a,b,1)))};
        });
        assert.equal(metrics.labels,count,id);
        assert.ok(Math.abs(metrics.center)<=6,`${id} drawing should center on the card: ${JSON.stringify(metrics)}`);
        assert.ok(metrics.extent>=(zoom===200?.44:width===320?.49:.53),`${id} the objects, not the labels, should occupy the stage`);
        assert.ok(metrics.labelRatio<=.50,`${id} labels should support, not overpower, the drawing`);
        assert.equal(metrics.railClash,false,id);
        assert.equal(metrics.collisions,false,id);
        const cta=card.getByRole('button',{name:'Check yourself',exact:true});
        if (zoom===100) {
          await page.waitForFunction(el=>{
            const dock=document.querySelector('.kelvin-mobile-dock');
            const r=el.getBoundingClientRect();
            return r.top>=0 && r.bottom<Math.min(innerHeight,dock?.getBoundingClientRect().top??innerHeight)-4;
          },await cta.elementHandle());
        }
        if(zoom===100 && id==='c8_2') await checkShortSwipes(context,page);
        if(process.env.ART_CAPTURE && zoom===100) await page.screenshot({path:`/tmp/kelvin-v504-${id}.png`});
        if (width===320) await context.setOffline(false);
      }
      console.log(`PASS ${width}px ${zoom}%: three Reel diagrams visually centered, full-size, and clear of the rail`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
