import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const samples = [
  ['c7_2','Clip on a thermometer',/A gauge reads pressure/, ['Gauge','Pressure','Pipe clamp','Pipe temperature']],
  ['c8_2','See what’s left',/The compound gauge shows vacuum/, ['Compound gauge','in. Hg vacuum','Micron gauge','Microns, absolute']],
];
try {
  for (const [width, contrast] of [[320, false], [390, false], [320, true]]) {
    const small = width === 320;
    const context = await browser.newContext({ viewport:{ width, height:small?640:830 },
      isMobile:true, hasTouch:true, colorScheme:small?'light':'dark', reducedMotion:small?'reduce':'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(7500);
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      if (contrast) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', '"tinted"'));
      const b = (scope, name) => scope.getByRole('button', { name, exact:typeof name === 'string' });
      const search = page.getByRole('dialog', {name:'Search Kelvin',exact:true});
      for (const [id,title,description,labels] of samples) {
        await page.goto(origin + '/?reels=1');
        await page.waitForFunction(() => !!navigator.serviceWorker.controller);
        if (contrast) await page.waitForFunction(() => document.documentElement.dataset.kelvinAppearance === 'contrast');
        await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}` });
        await b(page, 'Search Kelvin').tap();
        await b(search, 'All').tap();
        await search.getByRole('searchbox').fill(title);
        await b(search,new RegExp(title)).tap();
        await search.waitFor({state:'hidden'});
        await page.waitForFunction(id=>document.activeElement?.dataset.reelId===id,id);
        const reel=page.locator(`[data-reel-id="${id}"]`);
        const art=reel.getByRole('img',{name:description});
        await art.scrollIntoViewIfNeeded();
        for(const label of labels) assert.equal(await art.getByText(label,{exact:true}).count(),1);
        assert(await art.evaluate(svg=>{
          const boxes=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect());
          return boxes.every((b,i)=>boxes.slice(i+1).every(a=>b.right+1<a.left || a.right+1<b.left || b.bottom<a.top || a.bottom<b.top));
        }), `At ${width}px, ${id} labels must not collide with each other`);
        const colliding=await art.evaluate(svg=>[...svg.querySelectorAll('text')].filter(text=>{
          const t=text.getBoundingClientRect();
          return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].some(icon=>{
            const i=icon.getBoundingClientRect();
            return t.right+2>=i.left && i.right>=t.left && t.bottom>=i.top && i.bottom>=t.top;
          });
        }).map(t=>t.textContent));
        if (process.env.ART_CAPTURE) await art.screenshot({path:`/tmp/gauge-${id}-${width}-${contrast}.png`});
        assert.deepEqual(colliding,[],`At ${width}px, ${id} labels must stay clear of the action rail`);
      }
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px contrast=${contrast}: gauge and probe labels clear of reel actions`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
