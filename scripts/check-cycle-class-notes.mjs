import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const br=await chromium.launch(executablePath ? {executablePath, args:['--no-sandbox']} : {});
const url = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
for (const width of [320,390]) {
  const small=width===320;
  const colorScheme=small?'dark':(process.env.KELVIN_CYCLE_WIDE_THEME ?? 'light');
  const ctx=await br.newContext({viewport:{width,height:small?640:830},isMobile:true,hasTouch:true,reducedMotion:small?'reduce':'no-preference',colorScheme});
  const p=await ctx.newPage();p.setDefaultTimeout(8500);
  if(small)await p.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
  await p.goto(url);await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  if(small){await ctx.setOffline(true);await p.reload();}
  await p.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${small?'font-size:150% !important;':''}}`});
  const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'});
  for(const [chapter, title, expected] of [[5,'Receiver, metering device, accumulator',/A suction accumulator catches/],[6,'R-22: chart versus pipe',/13°F of superheat/],[5,'Worksheet: heat and transfer',/One ton of cooling/],[6,'Worksheet: R-22 chart estimates',/278.0 psig at 125°F/],[7,'Worksheet: high head and low suction',/A dirty filter/],[8,'Worksheet: pressure references',/PSIG is referenced to nearby air/],[8,'Worksheet: pressure and boiling',/Squeezing the same gas at a fixed temperature/]]) {
    const vacuumExample=title==='Worksheet: pressure references';
    const large=small && (chapter===7 || vacuumExample) ? await p.addStyleTag({content:'html:root{font-size:200% !important;}'}) : null;
    const name=new RegExp('^Chapter '+chapter+':');
    await b(p,name).first().tap();
    await b(p.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
    const lesson=p.getByRole('dialog',{name});
    const opener=b(lesson,'Refrigeration class notes');
    await b(lesson,'See the example').or(opener).first().waitFor();
    if (!await opener.isVisible()) await b(lesson,'See the example').tap();
    if (chapter===7 || vacuumExample) {
      const heading=lesson.getByRole('heading',{name:chapter===7?'0 psig ≈ 14.7 psia at standard atmosphere':'1,000 → 500 microns',exact:true});
      await heading.waitFor();
      if (vacuumExample) {
        await lesson.getByText(/Lower absolute pressure means a deeper vacuum/).waitFor();
        await lesson.getByText(/not an EPA recovery target or proof the system is dry/).waitFor();
      }
      if (large) {
        await p.waitForFunction(el=>{
          const pane=el.closest('.kelvin-lesson-scroll');
          const top=el.getBoundingClientRect(), frame=pane.getBoundingClientRect();
          const bottom = el.textContent.includes('microns') ? el.nextElementSibling.getBoundingClientRect().bottom : top.bottom;
          return pane.scrollTop <= 1 && top.top >= frame.top - 1 && bottom <= frame.bottom + 1;
        },await heading.elementHandle());
        await large.evaluate(el=>el.remove());
        console.log('PASS 320',chapter,'worked result visible at 200% offline');
      }
    }
    await opener.tap();
    const menu=p.getByRole('dialog',{name:'Refrigeration class notes',exact:true});
    if(small) await b(menu,title).press('Enter'); else await b(menu,title).tap();
    const topic=p.getByRole('dialog',{name:title,exact:true});
    await topic.getByText(expected).waitFor();
    if (title.startsWith('Receiver,')) {
      const trace=topic.getByRole('region',{name:'Trace the two vessel locations'});
      await trace.getByRole('list',{name:'Liquid line order'}).getByText('Condenser').waitFor();
      const accumulator=b(trace,'Suction accumulator');
      if(small) await accumulator.press('Enter'); else await accumulator.tap();
      await trace.getByRole('list',{name:'Suction line order'}).getByText('Compressor').waitFor();
    }
    if (title==='Worksheet: high head and low suction') {
      const trace=topic.getByRole('region',{name:'Compare both sides of the condenser'});
      const leave=b(trace,'Leaving air');
      if(small) await leave.press('Enter'); else await leave.tap();
      await trace.getByText(/Its temperature is not outdoor ambient/).waitFor();
      await b(topic,'Low suction').tap();
      const low=topic.getByRole('region',{name:'Compare low-suction clues'});
      await low.getByText(/A blocked return filter/).waitFor();
      await b(low,'Refrigerant feed').tap();
      await low.getByText(/A restriction can starve the evaporator/).waitFor();
      await trace.waitFor({state:'hidden'});
    }
    if (title==='Worksheet: heat and transfer') {
      const comparison=topic.getByRole('region',{name:'Compare three ways heat moves'});
      const radiation=b(comparison,'Radiation');
      if(small) await radiation.press('Space'); else await radiation.tap();
      await comparison.getByText(/Sunlight coming through a window/).waitFor();
    }
    if (title==='Worksheet: pressure references') {
      const trace=topic.getByRole('region',{name:'Compare the pressure zeros'});
      const vacuum=b(trace,'Perfect vacuum');
      if(small) await vacuum.press('Space'); else await vacuum.tap();
      await trace.getByText(/A micron gauge measures very low absolute pressure/).waitFor();
    }
    if (title==='Worksheet: pressure and boiling') {
      const compare=topic.getByRole('region',{name:'Compare compression and boiling'});
      await b(compare,'Boiling point').tap();
      const lower=b(compare,'Lower pressure');
      if(small) await lower.press('Space'); else await lower.tap();
      await compare.getByText(/this liquid reaches boiling at a lower temperature/).waitFor();
    }
    assert.equal(await topic.getByRole('link').count(),1);
    assert(await topic.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await b(topic,'Back to class topics').tap();await menu.waitFor();
    await p.waitForFunction(label=>document.activeElement?.textContent.trim()===label,title);
    await b(menu,/^Close/).first().tap();
    await p.waitForFunction(()=>document.activeElement?.textContent.trim()==='Refrigeration class notes');
    await b(lesson,'Save and close').tap();await lesson.waitFor({state:'hidden'});
    await b(p,name).first().tap();
    await b(p.locator('dialog[open]').last(),/^(Open|Continue|Review) lesson$/).tap();
    await opener.waitFor();
    await b(lesson,'Save and close').tap();await lesson.waitFor({state:'hidden'});
    console.log('PASS',width,chapter,'topic, back, focus and worked-step resume',small?'offline Contrast/150%':colorScheme);
  }
  await ctx.close();
}
} finally {await br.close();}
