import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const btn = (scope,name) => scope.getByRole('button',{name,exact:typeof name==='string'});
try {
  for (const [width,zoom] of [[320,200],[375,150],[390,100]]) {
    const context = await browser.newContext({viewport:{width,height:760},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(8000);
      const errors=[];page.on('pageerror',err=>errors.push(err.message));
      await page.goto(origin);
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      if(width===320){await context.setOffline(true);await page.reload();}
      const style = `html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`;
      await page.addStyleTag({content:style});
      const opener = btn(page,'Ask Kelvin');
      await opener.tap();
      const guide = page.getByRole('dialog',{name:'Kelvin Guide',exact:true});
      await guide.getByRole('heading',{name:'Suggested questions'}).waitFor();
      const before = await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([key])=>/progress|draft|score|round|mastery/i.test(key)).sort()));
      await btn(guide,'I have five minutes').press('Enter');
      const thread=guide.getByRole('list',{name:'Kelvin conversation'});
      await thread.getByRole('heading',{name:'Five-minute Core sprint'}).waitFor();
      await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='Five-minute Core sprint');
      assert.equal(await guide.getByRole('heading',{name:'Suggested questions'}).count(),0);
      const composer=guide.locator('footer').getByRole('textbox',{name:'Ask Kelvin'});
      await composer.waitFor();
      async function checkDock() {
        assert(await guide.evaluate(el=>{
          const scroller=el.querySelector('.kelvin-choice-sheet-body'), footer=el.querySelector('footer'), input=footer.querySelector('input');
          return scroller.scrollWidth<=scroller.clientWidth+1 &&
            scroller.getBoundingClientRect().bottom<=footer.getBoundingClientRect().top+1 &&
            input.getBoundingClientRect().bottom<=visualViewport.height+visualViewport.offsetTop &&
            input.getBoundingClientRect().height>=44;
        }));
      }
      await checkDock();
      // Shrink the visible viewport as a software-keyboard proxy in emulation.
      await page.setViewportSize({width,height:460});
      await checkDock();
      await page.setViewportSize({width,height:760});
      for(let step=1;step<=3;step++) {
        await thread.getByText(`Question ${step} of 3`,{exact:true}).waitFor();
        const group=thread.getByRole('group').last();
        const rows=group.getByRole('button');
        assert.equal(await rows.count(),2);
        await rows.first().press('Enter');
        await thread.getByRole('status').filter({hasText:'Clue:'}).waitFor();
        if(step === 1) {
          const picture = btn(thread,'See the clue with a picture');
          await picture.press('Enter');
          const example = page.getByRole('dialog',{name:'See the clue with a picture'});
          await example.getByRole('img').first().waitFor();
          await page.keyboard.press('Escape');
          await example.waitFor({state:'hidden'});
        }
        await btn(thread,step===3?'Finish sprint':'Next question').tap();
      }
      await thread.getByRole('heading',{name:'Sprint complete'}).waitFor();
      await composer.fill('What is superheat?');
      await composer.press('Enter');
      await thread.getByRole('heading',{name:/superheat/i}).last().waitFor();
      assert.equal(await thread.locator(':scope > li').count(),2);
      assert.equal(await thread.getByRole('heading',{name:'Sprint complete'}).count(),1);
      await btn(guide,'Back to suggestions').press('Enter');
      await guide.getByRole('heading',{name:'Suggested questions'}).waitFor();
      await page.waitForFunction(()=>document.activeElement?.textContent?.trim()==='I have five minutes');
      assert.equal(await thread.count(),0);
      assert.equal(await page.evaluate(()=>JSON.stringify(Object.entries(localStorage).filter(([key])=>/progress|draft|score|round|mastery/i.test(key)).sort())),before);
      await btn(guide,'I have five minutes').tap();
      await thread.getByRole('group').last().getByRole('button').first().tap();
      const openLesson = btn(thread,/Open Core lesson/);
      const chapter = (await openLesson.innerText()).match(/\d+$/)[0];
      await openLesson.tap();
      await guide.waitFor({state:'hidden'});
      await page.getByRole('dialog',{name:new RegExp('^Chapter '+chapter+':')}).waitFor();
      await page.keyboard.press('Escape');
      await opener.tap();
      await page.getByRole('dialog',{name:'Kelvin Guide'}).getByRole('heading',{name:'Suggested questions'}).waitFor();
      assert.deepEqual(errors,[]);
      console.log('PASS',width,zoom+'%', 'three inline questions, focus, dock, follow-up, reset and lesson navigation');
    } finally {await context.close();}
  }
} finally {await browser.close();}
