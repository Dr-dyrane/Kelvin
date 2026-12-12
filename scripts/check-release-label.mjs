import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
const host = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const version = (await readFile(new URL('../public/sw.js',import.meta.url),'utf8')).match(/cache-v(\d+)/)[1];
try {
  for (const width of [320,390,1024]) {
    const mobile = width<768;
    const context=await browser.newContext({viewport:{width,height:680},isMobile:mobile,hasTouch:mobile,colorScheme:width===320?'light':'dark'});
    const page=await context.newPage();
    await page.goto(host);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    await context.setOffline(true);
    await page.reload();
    if(width===320) await page.addStyleTag({content:'html:root{font-size:150% !important}'});
    if(mobile) await page.getByRole('button',{name:'Study menu',exact:true}).tap();
    const panel=mobile ? page.getByRole('dialog',{name:'Study menu',exact:true}) : page;
    const about=panel.getByLabel('About Kelvin',{exact:true});
    for(const text of ['Kelvin','Made by dyrane','Version '+version]) await about.getByText(text,{exact:true}).waitFor();
    assert(await about.evaluate(el=>{
      const pane=el.closest('[data-kelvin-sheet-scroll]')??el.parentElement;
      return pane.scrollWidth<=pane.clientWidth+1;
    }));
    await context.close();
    console.log('PASS '+width+'px offline: attribution and loaded release '+version);
  }
} finally {await browser.close();}
