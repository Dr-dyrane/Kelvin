import assert from 'node:assert/strict';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const narrowZoom = Number(process.env.KELVIN_LAB_PT_ZOOM ?? 150);
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args:['--no-sandbox'] } : {});
try {
 for (const width of [320,390]) {
  const context = await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,
    colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
  const page = await context.newPage();page.setDefaultTimeout(6500);
  if (process.env.TINT) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41','"tinted"'));
  await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');
  if (width===320 && process.env.KELVIN_LAB_PT_OFFLINE) {
   await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
   await context.setOffline(true);
   await page.reload();
  }
  await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${width===320?`font-size:${narrowZoom}% !important;`:''}}`});
  const button = (scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
  const lab=page.locator('main[data-kelvin-tab=lab]');
  await page.locator('#kelvin-path-lab').tap();
  const plot=lab.getByRole('img',{name:'R-32 pressure–temperature practice curve',exact:true});
  await plot.waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(330);
  if(process.env.TAG) await page.screenshot({path:`/tmp/kelvin-pt-${width}-${process.env.TAG}.png`});
  const [curveTop,curveBottom,dockTop]=await plot.evaluate(el=>{
   const rect=el.getBoundingClientRect();
   return [rect.top,rect.bottom,document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect().top];
  });
  console.log(width,'curve vertical bounds',curveTop,curveBottom,'dock top',dockTop);
  if(process.env.TAG==='before'){await context.close();continue;}
  assert(curveTop>=0&&curveBottom<=dockTop+1,'Entire R-32 curve and axes should be above the dock');
  assert.equal(await lab.getByRole('slider').getAttribute('aria-valuetext'),'45.0 degrees Fahrenheit, 133.1 psig');
  const fd=button(lab,'Refrigerant');
  assert(await fd.evaluate(el=>{const r=el.getBoundingClientRect();return r.height>=44&&r.bottom<=document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect().top;}));
  await button(lab,'Choose a lab').focus();
  await fd.tap();
  const gas=page.getByRole('dialog',{name:'Refrigerant',exact:true});
  await gas.waitFor();
  await button(gas,/^R-454B(?:\s|$)/).tap();
  await lab.getByRole('img',{name:'R-454B pressure–temperature practice curve',exact:true}).waitFor();
  assert(await fd.evaluate(el=>el===document.activeElement),'Gas selection returns focus to its picker');
  const allGases = button(lab,/^All P\/T refrigerants/);
  await button(lab,'Choose a lab').focus();
  await allGases.evaluate(el => el.click());
  const reference=page.getByRole('dialog',{name:'ESCO 2026 P/T reference',exact:true});
  await reference.getByRole('link',{name:/Source: ESCO 2026 chart/}).waitFor();
  await button(reference,/^Close/).tap();
  await reference.waitFor({state:'detached'});
  assert(await allGases.evaluate(el=>el===document.activeElement),'Reference returns focus to its original row');
  await fd.tap();
  await button(gas,'R-32').tap();
  await plot.waitFor();
  const rect=await plot.boundingBox(), y=rect.y+rect.height*.48;
  const input=await context.newCDPSession(page);
  try {
   const touch=(type,fraction)=>input.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:rect.x+fraction*rect.width,y}]});
   await touch('touchStart',.34);
   for(const fraction of [.45,.56,.68,.79])await touch('touchMove',fraction);
   await touch('touchEnd');
   assert.notEqual(await lab.getByRole('slider').getAttribute('aria-valuetext'),'45.0 degrees Fahrenheit, 133.1 psig');
  } finally {await input.detach();}
  await button(lab,'Back to Path').press('Enter');await page.waitForFunction(()=>document.activeElement?.id==='kelvin-path-lab');
  await page.locator('#kelvin-path-lab').tap();
  await button(lab,'Refrigerant').tap();
  await button(gas,/^R-454B(?:\s|$)/).tap();
  await button(lab,'−25° to 8°F').tap();
  await lab.getByRole('slider').press('ArrowLeft');
  const mathView = page.getByRole('dialog',{name:'Try pipe temperature math',exact:true});
  await button(lab,/^Try pipe temperature math/).tap();
  await button(mathView,'Warm coil').tap();
  const measurement = mathView.getByRole('spinbutton');
  await measurement.fill('-14');
  await measurement.press('Tab');
  const answer = await mathView.getByLabel('Subcooling result').textContent();
  await button(mathView,/^Close/).tap();
  const reading = await lab.getByRole('slider').getAttribute('aria-valuetext');
  await button(lab,'Back to Path').press('Enter');
  await button(page,'Chart').tap();
  await button(page,'Read the P/T chart').tap();
  await button(reference,/^Close/).tap();
  const dock = page.getByRole('navigation',{name:'Kelvin tabs'});
  await button(dock,'Path').tap();
  await page.locator('#kelvin-path-lab').tap();
  const blend = lab.getByRole('img',{name:'R-454B pressure–temperature practice curve',exact:true});
  await blend.waitFor();
  assert.equal(await lab.getByRole('slider').getAttribute('aria-valuetext'),reading);
  const tools = page.getByRole('dialog',{name:'Choose a lab',exact:true});
  await button(lab,'Choose a lab').tap();
  await button(tools,/^How cooling works/).tap();
  await button(lab,'Choose a lab').tap();
  await button(tools,/^Boiling & pipe temperatures/).tap();
  await blend.waitFor();
  assert.equal(await button(lab,'−25° to 8°F').getAttribute('aria-pressed'),'true');
  assert.equal(await lab.getByRole('slider').getAttribute('aria-valuetext'),reading);
  await button(lab,/^Try pipe temperature math/).tap();
  assert.equal(await measurement.inputValue(),'-14');
  assert.equal(await mathView.getByLabel('Subcooling result').textContent(),answer);
  console.log('PASS',width,'pressure practice survives a Chart visit and Lab tool switch');
  await context.close();
 }
}finally{await browser.close();}
