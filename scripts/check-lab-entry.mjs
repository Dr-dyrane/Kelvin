import assert from 'node:assert/strict';
const {chromium}=await import(process.env.KELVIN_PLAYWRIGHT_MODULE);
const browser=await chromium.launch({executablePath:process.env.KELVIN_BROWSER_EXECUTABLE,args:['--no-sandbox']});
try {
 for(const [width, fontSize, contrast] of [[320,150,false],[390,100,false],[320,200,true]]){
 const context=await browser.newContext({viewport:{width,height:width===320?640:830},isMobile:true,hasTouch:true,colorScheme:width===320?'light':'dark',reducedMotion:width===320?'reduce':'no-preference'});
 const page=await context.newPage();page.setDefaultTimeout(6000);
 if(contrast || process.env.TINT)await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
 await page.goto(process.env.KELVIN_TEST_URL ?? 'http://localhost:4173');await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${fontSize > 100 ? `font-size:${fontSize}% !important;` : ""}}`});
 const b=(s,n)=>s.getByRole('button',{name:n,exact:typeof n==='string'});const lab=page.locator('main[data-kelvin-tab=lab]'),cycle=lab.getByRole('region',{name:'Live cycle and gauge manifold'});
 const open=b(page,'Lab'),picker=b(lab,'Choose a lab');
 const capture=async name=>{if(!process.env.TAG)return;await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(350);await page.screenshot({path:`/tmp/lab-entry-${width}-${process.env.TAG||'base'}-${name}.png`});};
 await open.tap();await page.waitForFunction(()=>document.activeElement?.id==='kelvin-lab-title');await capture('default');
 await picker.tap();await b(page.getByRole('dialog',{name:'Choose a lab',exact:true}),/^How cooling works/).tap();
 await b(cycle,'Heat flow').waitFor();await capture('heat');
 const bounds=()=>cycle.locator('[data-study-art-light]').evaluate(el=>{const r=el.getBoundingClientRect();return [r.top,r.bottom,document.querySelector('nav[aria-label="Kelvin tabs"]').getBoundingClientRect().top];});
 if (fontSize === 200) {
   await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Choose a lab');
 }
 const [artTop, artBottom, dockTop] = await bounds();
 assert(artTop >= 0 && artBottom <= dockTop + 1, 'The entire cooling loop must sit above the dock: ' + [artTop, artBottom, dockTop]);
 assert(await lab.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Lab must not scroll horizontally');

 await b(lab,'Back to Path').tap();await page.waitForFunction(()=>document.activeElement?.id==='kelvin-path-lab');
 // Start and save the first learning step, then re-enter Lab from resumed Path.
 await capture('before-basics');await b(page,'Start basics').press('Enter');const basics=page.getByRole('dialog',{name:'Refrigeration basics',exact:true});
 await b(basics,'Next: What heat changes').waitFor();
 await b(basics,'Follow the loop').tap();await b(basics,'Next part').tap();
 await basics.getByText('Part 2 of 4',{exact:true}).waitFor();
 await b(basics,/^Close/).tap();
 await b(page,'Continue basics').waitFor();await open.tap();await b(cycle,'Heat flow').waitFor();
 assert.equal(await b(cycle,'Heat flow').getAttribute('aria-pressed'),'true');
 await b(lab,'Back to Path').tap();await page.waitForFunction(()=>document.activeElement?.id==='kelvin-path-lab');
 await b(page,'Continue basics').press('Enter');await b(basics,'Next: What heat changes').waitFor();
 await basics.getByText('Part 2 of 4',{exact:true}).waitFor();
 assert.equal(await b(basics,'Listen as I go').getAttribute('aria-pressed'),'false');
 await b(basics,'Next part').tap();
 await b(basics,'Outside').tap();
 await basics.getByText('Right, the heat goes outside.',{exact:true}).waitFor();
 await b(basics,/^Close/).tap();
 await b(page,'Continue basics').press('Enter');
 await basics.getByText('Right, the heat goes outside.',{exact:true}).waitFor();
 console.log('PASS',width,fontSize+'%', 'first and resumed Lab entry, Path focus and saved lesson');
 await context.close();
 }
} finally{await browser.close();}
