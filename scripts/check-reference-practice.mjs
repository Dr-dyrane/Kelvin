import assert from 'node:assert/strict';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { REFERENCE_TYPE_CASES } from '../src/referencePracticeCases.js';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const executablePath = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(executablePath ? { executablePath, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const second = process.env.KELVIN_REFERENCE_BATCH === '2';
const third = process.env.KELVIN_REFERENCE_BATCH === '3';
const fourth = process.env.KELVIN_REFERENCE_BATCH === '4';
const fifth = process.env.KELVIN_REFERENCE_BATCH === '5';
const mixed = process.env.KELVIN_REFERENCE_BATCH === '6';
const snap = process.env.KELVIN_REFERENCE_BATCH === '7';
const equipmentTest = process.env.KELVIN_REFERENCE_BATCH === '8';
const oilFoam = process.env.KELVIN_REFERENCE_BATCH === '9';
const outlet = process.env.KELVIN_REFERENCE_BATCH === '10';
const sds = process.env.KELVIN_REFERENCE_BATCH === '11';
const trapped = process.env.KELVIN_REFERENCE_BATCH === '12';
const shaft = process.env.KELVIN_REFERENCE_BATCH === '13';
const chargeRange = process.env.KELVIN_REFERENCE_BATCH === '14';
const leakDirection = process.env.KELVIN_REFERENCE_BATCH === '15';
const major = process.env.KELVIN_REFERENCE_BATCH === '16';
const classClues = process.env.KELVIN_REFERENCE_BATCH === '17';
const typeIIClues = process.env.KELVIN_REFERENCE_BATCH === '18';
const typeIIIClues = process.env.KELVIN_REFERENCE_BATCH === '19';
const typeIClues = process.env.KELVIN_REFERENCE_BATCH === '20';
const finishII = process.env.KELVIN_REFERENCE_BATCH === '21';
const expansion = process.env.KELVIN_REFERENCE_BATCH === '22';
const depth = process.env.KELVIN_REFERENCE_BATCH === '23';
const coreTypeDepth = process.env.KELVIN_REFERENCE_BATCH === '24';
const transfer = process.env.KELVIN_REFERENCE_BATCH === '25';
const field = process.env.KELVIN_REFERENCE_BATCH === '26';
const specialty = process.env.KELVIN_REFERENCE_BATCH === '27';
const bench = process.env.KELVIN_REFERENCE_BATCH === '28';
const condenserReclaim = process.env.KELVIN_REFERENCE_BATCH === '40';
const lockoutDehumidifier = process.env.KELVIN_REFERENCE_BATCH === '39';
const safetyDigital = process.env.KELVIN_REFERENCE_BATCH === '38';
const assurance = process.env.KELVIN_REFERENCE_BATCH === '37';
const certValve = process.env.KELVIN_REFERENCE_BATCH === '36';
const iceChiller = process.env.KELVIN_REFERENCE_BATCH === '35';
const aim = process.env.KELVIN_REFERENCE_BATCH === '34';
const circuit = process.env.KELVIN_REFERENCE_BATCH === '33';
const reclaim = process.env.KELVIN_REFERENCE_BATCH === '32';
const maintenance = process.env.KELVIN_REFERENCE_BATCH === '31';
const airside = process.env.KELVIN_REFERENCE_BATCH === '30';
const control = process.env.KELVIN_REFERENCE_BATCH === '29';
const cases = condenserReclaim ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-condenser-reclaim-')) : lockoutDehumidifier ? [...CORE_CASES.slice(206,218), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-i-dehumidifier-'))] : safetyDigital ? [...CORE_CASES.slice(194,206), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-safety-digital-'))] : assurance ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-assurance-')) : certValve ? [...CORE_CASES.slice(182,194), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-cert-valve-'))] : iceChiller ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ice-chiller-')) : aim ? [...CORE_CASES.slice(170,182), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-aim-scroll-'))] : circuit ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-circuit-')) : reclaim ? [...CORE_CASES.slice(158,170), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-reclaim-'))] : maintenance ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-maintenance-')) : airside ? [...CORE_CASES.slice(146,158), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-airside-'))] : control ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-control-')) : bench ? [...CORE_CASES.slice(130,146), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-bench-'))] : specialty ? REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-specialty-')) : field ? [...CORE_CASES.slice(114,130), ...REFERENCE_TYPE_CASES.filter(q=>q.id.startsWith('reference-ii-field-'))] : transfer ? ['i-certificate-retention','i-disposal-oil','i-winding-baseline','i-vacuum-insulation','i-controller-compatibility','iii-condenser-approach','iii-minimum-lift','iii-heat-recovery','iii-leak-body-local','iii-major-compressor','i-low-supply-voltage','i-start-winding-duty'].map(key=>REFERENCE_TYPE_CASES.find(q=>q.id==='reference-transfer-'+key)) : coreTypeDepth ? [
  ...['core-case-84','core-case-98','core-case-107','core-case-114'].map(key=>CORE_CASES.find(q=>q.id===key)),
  ...['bulb-force','ratio-absolute','very-high-critical','parts-cap','monitor-loss-limit'].map(key=>REFERENCE_TYPE_CASES.find(q=>q.id==='reference-ii-depth-'+key)),
] : depth ? ['i-independent-loops','i-capillary-block','i-hydrocarbon-tool','iii-absolute-conversion','iii-purge-separate-loop','iii-pressure-lift'].map(key=>REFERENCE_TYPE_CASES.find(q=>q.id==='reference-depth-'+key)) : expansion ? [
  CORE_CASES.find(q => q.id === 'core-case-69'),
  ...['i-delivery-notice','ii-component-charge-row','iii-refrigerant-class-boundary'].map(key => REFERENCE_TYPE_CASES.find(q => q.id === 'reference-' + key)),
] : finishII
  ? ['locates-vs-shows','rolling-after-verified','chronic-exact','trigger-exact','recovery-switch','table-exact-date','records-after-retirement','valve-isolated-gauge'].map(key => REFERENCE_TYPE_CASES.find(q => q.id === 'reference-' + key))
  : typeIClues
  ? REFERENCE_TYPE_CASES.filter(q => q.id.startsWith('reference-i-clue-'))
  : typeIIIClues
  ? REFERENCE_TYPE_CASES.filter(q => q.id.startsWith('reference-iii-clue-'))
  : typeIIClues
  ? ['bubble-liquid-line', 'pressure-clamp-pair', 'empty-receiver-liquid-return', 'verify-two-states', 'full-charge-mixed-methods']
    .map(key => REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-' + key))
  : classClues
  ? CORE_CASES.slice(63,68)
  : major
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-major-opening-time')]
  : leakDirection
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-iii-local-leak-direction')]
  : chargeRange
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-charge-normal-range')]
  : shaft
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-iii-open-drive-seal')]
  : trapped
  ? [CORE_CASES.find(q => q.id === 'core-case-63')]
  : sds
  ? [CORE_CASES.find(q => q.id === 'core-case-62')]
  : outlet
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-i-recovery-outlet')]
  : oilFoam
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-startup-foam')]
  : equipmentTest
  ? [CORE_CASES.find(q => q.id === 'core-case-61')]
  : snap
  ? [CORE_CASES.find(q => q.id === 'core-case-60')]
  : mixed
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-iii-mixed-use-capacity')]
  : fifth
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-high-side-evidence')]
  : fourth
  ? [REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-disposal-versus-service-records')]
  : third
  ? [CORE_CASES.find(q => q.id === 'core-case-51'), ...['i-vacuum-alternative', 'ii-leak-two-sections', 'ii-permanent-pump-out', 'iii-oil-isolated-receiver']
    .map(key => REFERENCE_TYPE_CASES.find(q => q.id === 'reference-' + key))]
  : second
  ? [CORE_CASES.find(q => q.id === 'core-case-50'), ...['i-static-cold-cylinder', 'ii-suction-air-or-feed', 'iii-purge-return']
    .map(key => REFERENCE_TYPE_CASES.find(q => q.id === 'reference-' + key))]
  : [CORE_CASES.find(q => q.id === 'core-case-46'), REFERENCE_TYPE_CASES[0], REFERENCE_TYPE_CASES[4], REFERENCE_TYPE_CASES[5]];
const phrases = condenserReclaim || lockoutDehumidifier || safetyDigital || assurance || certValve || iceChiller || aim || circuit || reclaim || maintenance || airside || control || bench || specialty || field || transfer || coreTypeDepth || depth || expansion || finishII || typeIIClues || typeIIIClues || typeIClues
  ? cases.map(q=>q.cue)
  : classClues
  ? ['vapor pump', 'scroll compressor', 'fixed orifice', 'heat intensity', 'cubic feet']
  : major
  ? ['5 square inches of flow area']
  : leakDirection
  ? ['pressure at each opening']
  : chargeRange
  ? ['startup log taken before operation stabilized']
  : shaft
  ? ['shaft enters the compressor casing']
  : trapped
  ? ['completely full of liquid']
  : sds
  ? ['exposure limits and recommended personal protective measures']
  : outlet
  ? ['the outlet hose is pinched']
  : oilFoam
  ? ['oil mixture foams']
  : equipmentTest
  ? ['two different models use the same refrigerant']
  : snap
  ? ['new equipment only']
  : mixed
  ? ['90 of its 180 tons']
  : fifth
  ? ['packing film blocks the condenser']
  : fourth
  ? ['a shop handles two field-installed']
  : third
  ? ['sell the used refrigerant', 'has reached a verified', 'can isolate the leaking section', 'permanently attached as a pump-out unit', 'oil drained into the system receiver']
  : second
  ? ['an r-22 classroom', 'a training cylinder is labeled', 'two walk-ins show low suction', 'a low-pressure chiller purge design']
  : ['a loop diagram', 'a sealed compact freezer', 'the crew used 0', 'a trainee writes'];
try {
  for (const width of [320,390]) {
    const small = width === 320;
    if (typeIIIClues || typeIClues) assert.equal(cases.length,3);
    const context = await browser.newContext({ viewport:{width,height:small?640:830}, isMobile:true, hasTouch:true,
      colorScheme:small?'light':'dark', reducedMotion:small?'reduce':'no-preference' });
    const page = await context.newPage();
    page.setDefaultTimeout(8500);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    try {
      if (small && major) await page.addInitScript(()=>localStorage.setItem('kelvin_theme_v41','"tinted"'));
      await page.goto(origin);
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
      if (small) { await context.setOffline(true); await page.reload(); }
      await page.addStyleTag({content:`html:root{--safe-top:47px;--safe-bottom:34px;${small?((condenserReclaim || lockoutDehumidifier || safetyDigital || assurance || certValve || iceChiller || aim || circuit || reclaim || maintenance || airside || control || bench || specialty || field || transfer || coreTypeDepth || depth || expansion || finishII || major || typeIIIClues || typeIClues)?'font-size:200% !important;':'font-size:150% !important;'):''}}`});
      const button = (scope, name) => scope.getByRole('button', {name,exact:typeof name === 'string'});
      const search = page.getByRole('dialog',{name:'Search Kelvin',exact:true});
      const drills = page.getByRole('dialog',{name:'Practice drills',exact:true});
      for (let i=0; i<cases.length; i++) {
        const {section, stem, cue, opts, source} = cases[i];
        await button(page,'Search Kelvin').tap();
        await button(search,'Practice').tap();
        await search.getByRole('searchbox').fill(phrases[i]);
        await search.getByText(stem,{exact:true}).tap();
        await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
        assert.equal(await drills.getByText('Key detail:',{exact:false}).count(),0);
        if (!section) {
          const confidence = drills.getByRole('group',{name:'Answer confidence'});
          if (await confidence.isVisible()) await confidence.getByRole('button').first().tap();
        }
        await button(drills,opts[major || chargeRange || leakDirection ? 1 : i % 2]).tap();
        const feedback = drills.getByRole('status').filter({hasText:'Key detail:'});
        await feedback.getByText('“'+cue+'”',{exact:true}).waitFor();
        assert.equal(await feedback.getByRole('link').getAttribute('href'),source.url);
        assert.ok(await drills.evaluate(el => el.scrollWidth <= el.clientWidth+1));
        if (depth && (i === 0 || i === 3)) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByRole('heading',{name:i===0?'What counts as small?':'Twenty-five on which scale?',exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
        }
        if (transfer && (i===0 || i===3 || i===5 || i===6 || i===9)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const titles={0:'What counts as small?',3:'Read the label first',5:'A leak can pull air in',6:'Twenty-five on which scale?',9:'Twenty-five on which scale?'};
          await lesson.getByRole('heading',{name:titles[i],exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (assurance && [0,4,7,10,12,13,18,20,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const titles={0:'Where does the gas go?',4:'Where does the gas go?',7:'Where does the gas go?',10:'What counts as small?',12:'Gas hides in oil',13:'Cold enough to freeze',18:'A leak can pull air in',20:'A leak can pull air in',23:'Twenty-five on which scale?'};
          await lesson.getByRole('heading',{name:titles[i],exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if ((lockoutDehumidifier || certValve || safetyDigital) && [12,14,16,18,20,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByRole('heading',{name:lockoutDehumidifier?'A tiny door into the system':'Two tanks, two jobs',exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (iceChiller && [0,3,6,9,12,13,14,18,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i<12?'A tiny door into the system':i===13||i===14?'Gas hides in oil':'Cold enough to freeze';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (aim && [12,13,15,18,20,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i===12?'Make the repair count':i<18?'A top-up isn’t a fix':'Two tanks, two jobs';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (circuit && [0,3,7,10,12,14,18,20,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i<12?'A tiny door into the system':i<20?'Cold enough to freeze':'Gas hides in oil';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (reclaim && [12,15,17,20,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByRole('heading',{name:'Find the right row',exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (maintenance && [0,3,5,8,12,17,23].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const titles={0:'A tiny door into the system',3:'Read the label first',5:'Where does the gas go?',8:'A tiny door into the system',12:'Cold enough to freeze',17:'Cold enough to freeze',23:'Cold enough to freeze'};
          await lesson.getByRole('heading',{name:titles[i],exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (control && [0,4,7,12,16,20,22].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i===0?'Read the label first':i<12?'A tiny door into the system':i===12?'A test can make things worse':i===22?'Cold enough to freeze':'A leak can pull air in';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if ((airside && [12,15,18,20,23].includes(i)) || (bench && [16,21,24,29,31].includes(i))) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByRole('heading',{name:'Two tanks, two jobs',exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (specialty && [0,4,14,16,24,28,31].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i===14?'Empty isn’t proof':i===0||i===4?'A tiny door into the system':i===24?'Cold enough to freeze':'A leak can pull air in';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (field && [16,22,29,30,31].includes(i)) {
          await button(drills,'Review this lesson').tap();
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const title=i===30?'Find the right row':i===31?'Read the work order':'Two tanks, two jobs';
          await lesson.getByRole('heading',{name:title,exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (coreTypeDepth && (i === 4 || i === 6 || i === 7)) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const titles={4:'Two tanks, two jobs',6:'Read the work order',7:'Make the repair count'};
          await lesson.getByRole('heading',{name:titles[i],exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (finishII) {
          assert.equal(cases.length,8);
          const opener=button(drills,'Review this lesson');
          if (i===0 || i===1 || i===2 || i===4 || i===7) {
            await opener.press('Enter');
            const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
            const titles={0:'A top-up isn’t a fix',1:'Know what full means',2:'Make the repair count',4:'Find the right row',7:'Two tanks, two jobs'};
            await lesson.getByRole('heading',{name:titles[i],exact:true}).waitFor();
            await button(lesson,'Back to practice').last().tap();
            await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
            assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
            await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
          }
        }
        if (typeIClues) {
          await button(drills,'Review this lesson').press('Enter');
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const reveal=button(lesson,i===2 ? 'Check the record' : 'Compare a working and stopped compressor');
          const opener=button(lesson,'Recovery targets');
          if (i===2) {
            const worked=lesson.getByText(/It gives the recoverer’s name and address/);
            if (!await worked.isVisible()) await reveal.tap();
            await worked.waitFor();
          } else {
            await reveal.or(opener).first().waitFor();
            if (await reveal.isVisible()) await reveal.tap();
            await opener.press('Enter');
            const targets=page.getByRole('dialog',{name:'Recovery targets',exact:true});
            await targets.getByText(i===0 ? /not what the cylinder weighs in total/ : /0 psig is room pressure/).waitFor();
            await button(targets,/^Close/).first().tap();
          }
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (typeIIIClues) {
          await button(drills,'Review this lesson').press('Enter');
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const example = [/purge log don’t measure pounds/, /the recheck is above the target/, /verify actual flow/][i];
          await lesson.getByText(example).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[i % 2]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (typeIIClues && i===1) {
          const opener=button(drills,'Review this lesson');
          await opener.press('Enter');
          const lesson=page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByRole('heading',{name:'Gauge, chart, or thermometer?',exact:true}).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[1]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (major) {
          await feedback.getByText(/Both conditions matter/).waitFor();
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const exampleTrigger = button(lesson,'Fan motor or condenser?');
          await exampleTrigger.press('Enter');
          const example = page.getByRole('dialog',{name:'Fan motor or condenser?',exact:true});
          await example.getByText(/opening over 4 square inches/).waitFor();
          await example.getByRole('link',{name:'Federal definition of major repair'}).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Fan motor or condenser?');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[1]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
          console.log('PASS',width,'major work, full rule, exact answer and focus return');
        }
        if (leakDirection) {
          await feedback.getByText(/The equipment class alone does not tell you the local direction/).waitFor();
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByText(/At a spot above room pressure, refrigerant can leak outward/).waitFor();
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[1]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
          console.log('PASS',width,'Type III pressure comparison → lesson → exact wrong answer and focus');
        }
        if (chargeRange) {
          await feedback.getByText(/Averaging numbers from unrelated conditions/).waitFor();
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await button(lesson,/^Documented full charge/).tap();
          await button(lesson,'How full charge is determined').press('Enter');
          const sheet = page.getByRole('dialog',{name:'How full charge is determined',exact:true});
          const example = sheet.getByRole('region',{name:'Worked example: the normal operating range'});
          await example.getByText('(60 + 84) ÷ 2 = 72 lb of full charge.',{exact:true}).waitFor();
          await button(sheet,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='How full charge is determined');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[1]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
          console.log('PASS',width,'full-charge practice → worked range → same wrong answer and focus');
        }
        if (fourth) {
          const jump = button(drills,'Open Chapter 14');
          await jump.tap();
          const lesson = page.getByRole('dialog',{name:/^Chapter 14:/});
          await button(lesson,'Compare the jobs').tap();
          await button(lesson,'Equipment label').tap();
          await button(lesson,'Disposal record').tap();
          await lesson.getByText(/month’s R-22 total/).waitFor();
          await button(lesson,'Save and close').tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Open Chapter 14');
          console.log('PASS',width,'Type II → Core Chapter 14 worked example → exact answer and focus');
        }
        if (outlet) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const opener = button(lesson,'Recovery machine shuts off');
          const reveal = button(lesson,'Compare a working and stopped compressor');
          await opener.or(reveal).first().waitFor();
          if (await reveal.isVisible()) await reveal.tap();
          await opener.press('Enter');
          const example = page.getByRole('dialog',{name:'Recovery machine shuts off',exact:true});
          await example.getByText(/inlet valve on that cylinder is closed/).waitFor();
          await example.getByText(/not a settled cylinder reading/).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Recovery machine shuts off');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (oilFoam) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          const row = button(lesson,/High pressure, Under 200 lb, 0 inches Hg vacuum/i);
          const opener = button(lesson,'Why warm the oil?');
          await row.or(opener).first().waitFor();
          if (await row.isVisible()) await row.tap();
          await opener.press('Enter');
          const example = page.getByRole('dialog',{name:'Why warm the oil?',exact:true});
          await example.getByText(/refrigerant can boil out of the oil/).waitFor();
          await example.getByText(/Foam alone does not prove/).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Why warm the oil?');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (trapped) {
          await button(drills,'Open Chapter 16').tap();
          const lesson = page.getByRole('dialog',{name:/^Chapter 16:/});
          await button(lesson,'Cylinder and scale').tap();
          const opener = button(lesson,'Why trapped liquid pressure rises');
          await opener.press('Enter');
          const example = page.getByRole('dialog',{name:'Why trapped liquid pressure rises',exact:true});
          await example.getByText(/has almost nowhere to go/).waitFor();
          assert.equal(await example.getByRole('link').getAttribute('href'),source.url);
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Why trapped liquid pressure rises');
          await button(lesson,'Save and close').tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Open Chapter 16');
        }
        if (sds) {
          await button(drills,'Open Chapter 15').tap();
          const lesson = page.getByRole('dialog',{name:/^Chapter 15:/});
          await button(lesson,'Vacuum trends').tap();
          await button(lesson,'Locate the leak').tap();
          const opener = button(lesson,'Find chemical safety information');
          await opener.press('Enter');
          const example = page.getByRole('dialog',{name:'Find chemical safety information',exact:true});
          await example.getByText(/Section 8 of its Safety Data Sheet/).waitFor();
          assert.equal(await example.getByRole('link').getAttribute('href'),source.url);
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Find chemical safety information');
          await button(lesson,'Save and close').tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Open Chapter 15');
        }
        if (equipmentTest) {
          await button(drills,'Open Chapter 15').tap();
          const lesson = page.getByRole('dialog',{name:/^Chapter 15:/});
          await button(lesson,'Vacuum trends').tap();
          await button(lesson,'Locate the leak').tap();
          await lesson.getByText(/A P\/T chart gives saturation pressure, not a safe test limit/).waitFor();
          await button(lesson,'Save and close').tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Open Chapter 15');
        }
        if (snap) {
          await button(drills,'Open Chapter 10').tap();
          const lesson = page.getByRole('dialog',{name:/^Chapter 10:/});
          await button(lesson,'Compare codes').tap();
          await button(lesson,'A vs. B').tap();
          await button(lesson,'Read a SNAP listing').press('Enter');
          const example = page.getByRole('dialog',{name:'Read a SNAP listing',exact:true});
          await example.getByText(/new stand-alone cooler/).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Read a SNAP listing');
          await button(lesson,'Save and close').tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Open Chapter 10');
        }
        if (shaft) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await lesson.getByText(/worn seal around the compressor’s drive shaft/).waitFor();
          await button(lesson,'From the room into the chiller').tap();
          await button(lesson,'Where the drive shaft is sealed').press('Enter');
          const example = page.getByRole('dialog',{name:'Where the drive shaft is sealed',exact:true});
          await example.getByText(/the motor is outside the refrigerant casing/).waitFor();
          await example.getByText(/not proof that this seal is leaking/).waitFor();
          assert.equal(await example.getByRole('link').getAttribute('href'),source.url);
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Where the drive shaft is sealed');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (mixed) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await button(lesson,'From the room into the chiller').tap();
          await button(lesson,'Which job does the chiller serve?').press('Enter');
          const example = page.getByRole('dialog',{name:'Which job does the chiller serve?',exact:true});
          await example.getByText(/98 of 200 tons = 49%/).waitFor();
          await example.getByText(/Exactly 50% qualifies/).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Which job does the chiller serve?');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
        }
        if (fifth) {
          await button(drills,'Review this lesson').tap();
          const lesson = page.getByRole('dialog',{name:'Types I–III lessons',exact:true});
          await button(lesson,/Condenser → metering device/).tap();
          await button(lesson,'High pressure is a clue').press('Enter');
          const example = page.getByRole('dialog',{name:'High pressure is a clue',exact:true});
          await example.getByText('One high-side reading does not prove what is wrong.',{exact:true}).waitFor();
          await example.getByText(/Air not moving across the coil/).waitFor();
          await button(example,/^Close/).first().tap();
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='High pressure is a clue');
          await button(lesson,'Back to practice').last().tap();
          await drills.getByRole('heading',{name:stem,exact:true}).waitFor();
          assert.equal(await button(drills,opts[0]).getAttribute('aria-pressed'),'true');
          await page.waitForFunction(()=>document.activeElement?.textContent.trim()==='Review this lesson');
          console.log('PASS',width,'Type II condenser worked example, keyboard close and return state');
        }
        await button(drills,/^Close/).first().tap();
        await drills.waitFor({state:'hidden'});
        console.log('PASS',width,section??'Core',small?'offline':'online','exact search, cue after answer, source, close');
      }
      assert.deepEqual(errors,[]);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
