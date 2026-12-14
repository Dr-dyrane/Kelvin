import assert from 'node:assert/strict';
import { BASICS_PROGRESS_KEY, BASICS_CASE } from '../src/refrigerationBasics.js';
import { WALKTHROUGH_CHECKS } from '../src/unitTwoRecallData.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
try {
for (const [width,contrast] of [[320,false],[390,false],[320,true]]) {
  const narrow = width === 320;
  const context = await browser.newContext({viewport:{width,height:narrow?640:710},isMobile:true,hasTouch:true,
    colorScheme:narrow?'light':'dark',reducedMotion:narrow?'reduce':'no-preference'});
  try {
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(7000);
    if (contrast) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
    await page.goto(origin);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    if(narrow){await context.setOffline(true);await page.reload();}
    await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${narrow?'font-size:150% !important;':''}}`});
    if (contrast) await page.waitForFunction(()=>document.documentElement.dataset.kelvinAppearance==='contrast');
    const before = await page.evaluate(key=>localStorage.getItem(key),BASICS_PROGRESS_KEY);
    const view = name=>page.getByRole('dialog',{name,exact:true});
    const button = (name,scope=page)=>scope.getByRole('button',{name,exact:typeof name==='string'});
    const click = (name,scope=page)=>button(name,scope).tap();
    const layout = async name=>{
      const sheet=view(name);
      const evidence=await sheet.evaluate(async el=>{
        await Promise.all(el.getAnimations().map(animation=>animation.finished.catch(()=>{})));
        const body=el.querySelector('.kelvin-choice-sheet-body');
        const footer=el.querySelector('footer');
        return [document.documentElement.scrollWidth<=innerWidth+1, body.scrollWidth<=body.clientWidth+1,
          footer.scrollWidth<=footer.clientWidth+1, Math.abs(el.getBoundingClientRect().bottom-innerHeight)<=1,
          parseFloat(getComputedStyle(footer).paddingBottom)>=34];
      });
      assert.deepEqual(evidence,[true,true,true,true,true],name);
      const edge=await sheet.evaluate(el=>{
        const body=el.querySelector('.kelvin-choice-sheet-body');
        const header=el.querySelector('.kelvin-choice-sheet-header');
        const active=document.activeElement;
        if(body.contains(active)) active.blur();
        const original=body.scrollTop;
        body.scrollTop=75;
        const scrollable=body.scrollHeight>body.clientHeight+1;
        const bounds=body.getBoundingClientRect();
        const fixed=header.getBoundingClientRect();
        const close=header.querySelector('button:last-child');
        const hit=close.getBoundingClientRect();
        const footer=el.querySelector('.kelvin-choice-sheet-footer');
        const footerTop=footer.getBoundingClientRect().top;
        const primary=footer.querySelector('button:not(:disabled)');
        const primaryRect=primary?.getBoundingClientRect();
        const footerButtonReachable=!primary || primary.contains(document.elementFromPoint(primaryRect.x+primaryRect.width/2,primaryRect.y+primaryRect.height/2));
        const footerOverlap=bounds.bottom-footerTop;
        const footerBlur=getComputedStyle(footer,'::before').backdropFilter;
        body.scrollTop=body.scrollHeight;
        const tail=parseFloat(getComputedStyle(body).paddingBottom);
        const result={
          overlap:fixed.bottom-bounds.top,
          mask:getComputedStyle(body).maskImage,
          blur:getComputedStyle(header,'::before').backdropFilter,
          footerOverlap, footerBlur, footerButtonReachable, canClearFooter:tail>footerOverlap,
          keptHeaderTarget:close.contains(document.elementFromPoint(hit.x+hit.width/2,hit.y+hit.height/2)),
          stillScrolls:!scrollable||body.scrollTop>0,
        };
        body.scrollTop=original;
        if(body.contains(active)) active.focus({preventScroll:true});
        return result;
      });
      assert(edge.keptHeaderTarget && edge.stillScrolls && edge.footerButtonReachable && edge.canClearFooter, name + ' header controls and native scrolling');
      if(contrast) {
        assert(Math.abs(edge.overlap)<1 && Math.abs(edge.footerOverlap)<1 && edge.mask==='none', name + ' solid high-contrast edge');
      } else {
        assert(edge.overlap>=15 && edge.mask.includes('rgba(0, 0, 0, 0) 0px')
          && edge.blur.includes('blur') && edge.footerOverlap>=19 && edge.footerBlur.includes('blur'), name + ' moving content fades under the pinned header ' + JSON.stringify(edge));
      }
    };
    const checkArtSurface = async view => {
      const surface = view.getByRole('region',{name:'Live cycle and gauge manifold'});
      assert.deepEqual(await surface.evaluate(el=>{
        const plane=el.querySelector('[data-study-art-light]');
        const note=el.querySelector('[aria-live="polite"]');
        return {plate: getComputedStyle(el).backgroundColor, artOnly: !!plane && !plane.contains(note),
          readingUnderArt: plane?.nextElementSibling===note, lighting: getComputedStyle(plane).backgroundImage.includes('radial-gradient'),
          clearContrast: document.documentElement.dataset.kelvinAppearance!=='contrast' ||
            getComputedStyle(plane).getPropertyValue('--kelvin-illustration-strength').trim()==='0%'};
      }), {plate:'rgba(0, 0, 0, 0)', artOnly:true, readingUnderArt:true, lighting:true, clearContrast:true},
        'The shared Lab treatment lights only the figure and keeps reading off the plate');
    };
    const title='From loop to gauges';
    const guide=view(title);
    await button('Start basics').waitFor();
    await click('Study options');
    await click(/^Getting started/,view('Study options'));
    await click('About the ESCO Exam & Certification',view('Getting started'));
    const orientation=view('About the ESCO Exam & Certification');
    await orientation.getByText(/17 in Core and 24 in Type II/).waitFor();
    await orientation.getByText(/qualifying registered apprentice/).waitFor();
    await button('Read Chapter 1 notes',orientation).waitFor();
    assert(await orientation.evaluate(el=>el.scrollWidth <= el.clientWidth+1));
    await page.keyboard.press('Escape');
    assert(await button('About the ESCO Exam & Certification',view('Getting started')).evaluate(el=>el===document.activeElement));
    await page.keyboard.press('Escape');
    await view('Study options').waitFor();
    await click(/^Close/,view('Study options'));
    await view('Study options').waitFor({state:'hidden'});
    await button('Start basics').waitFor();

    await page.waitForFunction(() => [...document.fonts].some(face => face.family === 'Geist' && face.status === 'loaded'));
    assert(await page.locator('.kelvin-next-up h1').evaluate(el => getComputedStyle(el).fontFamily.startsWith('Geist')),
      'The installed build should use the bundled Geist font, even after offline reload');

    assert.deepEqual(await page.locator('.kelvin-next-up').evaluate(el => {
      const art = el.querySelector('.kelvin-heat-preview');
      return [getComputedStyle(el).backgroundColor, getComputedStyle(el.querySelector('h1')).fontWeight,
        getComputedStyle(art).backgroundColor !== 'rgba(0, 0, 0, 0)', document.documentElement.scrollWidth <= innerWidth + 1];
    }), ['rgba(0, 0, 0, 0)', '600', true, true], 'Path title stays on the canvas while the art has a defined tile');

    await button('Cycle, chart & gauges').focus();
    await button('Cycle, chart & gauges').press('Enter');
    const loop = guide.getByRole('group',{name:/Vapor-compression loop/});
    await loop.waitFor();
    await checkArtSurface(guide);
    const readDrawing = svg=>svg.evaluate(el=>el.innerHTML.replace(/<title[^>]*>/,'<title>'));
    const initialDrawing = await readDrawing(loop);
    assert.equal(await loop.getByText('High side',{exact:true}).count(),0,'The pressure overlay is off initially, as in Lab');
    const divide = button('Show high & low sides',guide);
    await divide.tap();
    await loop.getByText('High side',{exact:true}).waitFor();
    await divide.tap();
    assert.equal(await readDrawing(loop),initialDrawing,'The overlay switches off without changing the cycle');
    assert(await loop.evaluate(art=>art.closest('section').parentElement.firstElementChild===art.closest('section')),
      'The walkthrough leads with the diagram, like Lab');
    await layout(title);
    await guide.getByText('Cooling check · 1 of 3',{exact:true}).waitFor();
    const caseTitle=guide.getByRole('heading',{name:'Where does the heat go?'});
    assert.equal(await caseTitle.evaluate(el=>getComputedStyle(el).fontWeight),'500');
    assert.equal(await guide.getByRole('group',{name:/Vapor-compression loop/}).getByRole('button').count(),4);
    const rootScroll=await page.evaluate(()=>scrollY);
    const part=button(/Metering device/,guide);
    await part.focus();await part.press('Enter');
    assert.equal(await part.getAttribute('aria-pressed'),'true');
    const flow = guide.locator('[data-cycle-activation]');
    const outlet = guide.locator('[data-cycle-departure="2"]');
    await flow.waitFor({state:'attached'});
    assert.equal(await flow.getAttribute('d'), await outlet.getAttribute('d'), 'Feedback follows the selected outlet exactly');
    const motion = await flow.evaluate(el => ({
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      name: getComputedStyle(el).animationName,
      count: Number(el.dataset.cycleActivation),
    }));
    assert.equal(motion.name, motion.reduced ? 'none' : 'kelvin-cycle-departure');
    await part.press('Enter');
    assert.equal(Number(await flow.getAttribute('data-cycle-activation')), motion.count + 1);

    await click('P/T',guide);
    await guide.getByText(/Figure 2/).first().waitFor();
    await guide.getByText(new RegExp(BASICS_CASE.pressure.toString().replace('.','\\.'))).first().waitFor();
    await layout(title);
    await click('Open full P/T table',guide);
    const full=view('Full P/T table');
    await layout('Full P/T table');
    assert(await full.getByRole('row').count()>12);
    await page.keyboard.press('Escape');
    await button('Open full P/T table',guide).waitFor();
    assert(await button('Open full P/T table',guide).evaluate(el=>{
      const pane=el.closest('.kelvin-choice-sheet-body').getBoundingClientRect();
      const item=el.getBoundingClientRect();
      return el===document.activeElement && item.top>=pane.top-1 && item.bottom<=pane.bottom+1;
    }));
    await click('Gauges',guide);
    await guide.getByText(/of superheat/).first().waitFor();
    await guide.getByText('Cooling check · 3 of 3',{exact:true}).waitFor();
    const readings = guide.getByLabel('Readings from the same R-32 unit');
    for (const value of [`${BASICS_CASE.pressure} psig`, `${BASICS_CASE.saturation}°F`, `${BASICS_CASE.pipe}°F`]) {
      await readings.getByText(value,{exact:true}).waitFor();
    }
    assert.equal(await guide.locator('footer').getByRole('button',{name:'Check yourself'}).count(),0);
    assert.equal(await guide.locator('.kelvin-choice-sheet-body').getByRole('button',{name:'Check yourself'}).count(),1);
    await guide.getByText(/8°F subcooling/).waitFor();
    await guide.getByText(/Use microns/).waitFor();
    const dials = guide.getByRole('group',{name:/Illustrative manifold/});
    await checkArtSurface(guide);
    const gaugeLayout = await dials.evaluate(art=>{
      const stage=art.closest('section');
      return {first: stage.parentElement.firstElementChild===stage, face: art.textContent,
        artNearHeader: art.getBoundingClientRect().top < stage.closest('dialog').querySelector('footer').getBoundingClientRect().top};
    });
    assert(gaugeLayout.first && gaugeLayout.artNearHeader,'Lead the Gauges step with the instrument, as in Lab');
    assert(await button(/Blue compound gauge/,dials).evaluate(el=>el===document.activeElement),
      'Entering Gauges focuses the first part of the diagram, not the text below it');
    assert.match(gaugeLayout.face,/0–800 psig/);
    assert.match(gaugeLayout.face,/133\.1 psig/);
    assert.match(gaugeLayout.face,/Pipe temperature clips|Clamp-on temperature probes/);
    assert.equal(gaugeLayout.face.includes('55°F'),false,'The case thermometer value belongs in the reading, not on the manifold drawing');
    const clamp = button(/Clamp-on probes/,dials);
    await clamp.focus();
    await clamp.press('Enter');
    assert.equal(await clamp.getAttribute('aria-pressed'),'true');
    const clampTrace = dials.locator('[data-gauge-feedback="clamps"]');
    assert.equal(await clampTrace.locator('path').count(),2);
    assert.equal(await clampTrace.locator('path').first().evaluate(el => getComputedStyle(el).animationName),
      motion.reduced ? 'none' : 'kelvin-cycle-departure');
    await guide.getByText(/the pipe itself/).waitFor();

    await layout(title);
    await click('Check yourself',guide);
    const recall=view('Check yourself');
    await layout('Check yourself');
    assert.equal(await recall.getByRole('table').count(),0);
    assert.equal(await recall.getByRole('group',{name:/Vapor-compression loop/}).count(),0);
    await click(WALKTHROUGH_CHECKS[0].choices[0],recall);
    await recall.getByRole('status').filter({hasText:/Here’s the clue/}).waitFor();
    await click('Next example',recall);
    await click('Show explanation',recall);
    await recall.getByRole('status').filter({hasText:/52°F/}).waitFor();
    await click('Next example',recall);
    await recall.getByRole('heading',{name:/What is the subcooling/}).waitFor();
    assert.equal(await recall.getByText(/°F of subcooling/).count(), 0);
    await click(WALKTHROUGH_CHECKS[2].choices[1],recall);
    await recall.getByRole('status').filter({hasText:/11°F of subcooling/}).waitFor();
    await click('Next example',recall);
    await recall.getByRole('heading',{name:'Can you trace the whole cooling loop?'}).waitFor();
    assert.equal(await recall.getByRole('group',{name:'Answer choices'}).count(),0);
    assert.equal(await recall.getByText(/compressor \(pressure rises/).count(),0);
    await click('Show explanation',recall);
    await recall.getByRole('status').filter({hasText:/compressor \(pressure rises/}).waitFor();
    await click('Previous check',recall);
    await recall.getByRole('status').filter({hasText:/11°F of subcooling/}).waitFor();
    await click('Next example',recall);
    await click('Next example',recall);
    await recall.getByRole('heading',{name:'What would you check next?'}).waitFor();
    assert.equal(await recall.getByText(/Check that air is moving freely/).count(),0);
    await click('Show explanation',recall);
    await recall.getByRole('status').filter({hasText:/12°F of superheat.*Check that air is moving freely/}).waitFor();
    await click('Compare answers',recall);
    const key=view('Your answer guide');
    await layout('Your answer guide');
    await key.getByText('The metering device',{exact:true}).waitFor();
    await click('Cycle',key);
    await guide.getByRole('group',{name:/Vapor-compression loop/}).waitFor();
    await click('Gauges',guide);
    await click('Check yourself',guide);
    await recall.getByRole('status').filter({hasText:/Here’s the clue/}).waitFor();
    await click('Cycle',recall);
    assert.equal(await page.evaluate(()=>scrollY),rootScroll);
    await click(/^Close/,guide);
    await guide.waitFor({state:'detached'});
    await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label') === 'Cycle, chart & gauges');
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),BASICS_PROGRESS_KEY),before);
    await click('Start basics');
    const basics=view('Refrigeration basics');
    await basics.getByRole('heading',{name:'Where does the heat go?'}).waitFor();
    await layout('Refrigeration basics');
    await click('Back to the overview',basics);
    await basics.getByRole('heading',{name:'See how an AC moves heat'}).waitFor();
    const freshTop=await basics.evaluate(el=>{
      const body=el.querySelector('.kelvin-choice-sheet-body');
      return [body.scrollTop, el.querySelector('h3').getBoundingClientRect().top-el.querySelector('header').getBoundingClientRect().bottom];
    });
    assert.equal(freshTop[0],0);
    assert(freshTop[1]>=0,'The opening title must be below the pinned header at rest');
    await click(/^Close/,basics);
    await basics.waitFor({state:'detached'});
    await click('Lab');
    await click('Choose a lab');
    await click(/^How cooling works/,view('Choose a lab'));
    const labLoop = page.locator('main[data-kelvin-tab="lab"]').getByRole('group',{name:/Vapor-compression loop/});
    await labLoop.waitFor();
    assert.equal(await readDrawing(labLoop),initialDrawing,'The Walkthrough and Lab use the same initial SVG in Learn');
    assert.deepEqual(errors,[]);
    console.log(`PASS ${width}px${contrast?' high contrast':''}: one-tap entry, loop, table, gauge example, recall and return focus`);
  } finally {await context.close();}
}
} finally {await browser.close();}
