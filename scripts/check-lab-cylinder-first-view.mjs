import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath=process.env.KELVIN_BROWSER_EXECUTABLE;
const browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const origin=process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const b=(scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'});
try{
 for(const [width,zoom] of [[320,200],[390,100]]) {
  const narrow=width===320;
  const context=await browser.newContext({viewport:{width,height:narrow?640:830},isMobile:true,hasTouch:true,colorScheme:'dark',reducedMotion:'reduce'});
  try{
   const page=await context.newPage();
   page.setDefaultTimeout(8000);
   if(narrow) await context.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
   await page.goto(origin);
   if(narrow){await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller),null,{timeout:20000});await context.setOffline(true);await page.reload();}
   await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;font-size:${zoom}% !important}`});
   await page.locator('#kelvin-path-lab').tap();
   const lab=page.locator('main[data-kelvin-tab="lab"]');
   await b(lab,'Choose a lab').tap();
   await b(page.getByRole('dialog',{name:'Choose a lab'}),/^Fill a tank/).tap();
   const simulator=lab.getByRole('region',{name:'Cylinder simulator'});
   const cutaway=simulator.getByRole('img',{name:/Recovery cylinder cutaway/});
   await cutaway.waitFor();
   const slider=simulator.getByRole('slider');
   const metrics=await simulator.evaluate(e=>{const box=x=>{const r=x.getBoundingClientRect();return [r.top,r.bottom,r.width,r.height];};return {selector:box(e.querySelector('[role=group]')),cutaway:box(e.querySelector('svg[role=img]')), slider:box(e.querySelector('input[type=range]')),dock:box(document.querySelector('nav[aria-label="Kelvin tabs"]')),y:scrollY};});
   assert(metrics.cutaway[0] >=47 && metrics.cutaway[1] < metrics.slider[0]);
   assert(metrics.slider[1] <= metrics.dock[0]+1 && metrics.slider[3]>=44,'Cutaway and full slider appear together above the dock');
   assert(await cutaway.evaluate(e=>{
     const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }),'The cutaway is not covered by the sticky toolbar');
   assert(await slider.evaluate(e=>{
     const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e;
   }),'The slider is reachable without an extra scroll');
   const r=await slider.boundingBox();
   await page.touchscreen.tap(r.x+r.width*.76,r.y+r.height/2);
   assert.notEqual(await slider.inputValue(),'52','A real touch changes the illustrative fill');
   await slider.fill('79');
   assert.match(await cutaway.getAttribute('aria-label'),/79 percent full/);
   await slider.press('ArrowRight');
   assert.equal(await slider.getAttribute('aria-valuetext'),'80 percent, Flow stops');
   assert.match(await cutaway.getAttribute('aria-label'),/80 percent full, float at shutoff/);
   await slider.press('ArrowRight');
   await simulator.getByText('Too full',{exact:true}).waitFor();
   await b(simulator,'Single-use tank').tap();
   await b(simulator,'Red stripe (A2L)').tap();
   await b(simulator,'Watch it tighten left').press('Enter');
   await simulator.getByRole('status').filter({hasText:'Counterclockwise'}).waitFor();
   await b(simulator,'Refillable tank').tap();
   assert.equal(await slider.inputValue(),'81','Switching the artwork preserves the fill');
   await simulator.getByText(/percentage is simulated liquid volume/).waitFor();
   await b(simulator,'Cylinder testing and reuse').press('Enter');
   await page.getByRole('dialog',{name:'Cylinder testing and reuse'}).getByText(/no single five-year rule/).waitFor();
   await page.keyboard.press('Escape');
   await page.getByRole('dialog',{name:'Cylinder testing and reuse'}).waitFor({state:'hidden'});
   console.log('PASS',width,zoom+'%',metrics.cutaway,metrics.slider,'touch, keyboard, switching cylinders and preserved fill');
  }finally{await context.close();}
 }
}finally{await browser.close();}
