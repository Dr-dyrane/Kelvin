import assert from 'node:assert/strict';

const { chromium } = await import(process.env.KELVIN_PLAYWRIGHT_MODULE ?? 'playwright');
const path = process.env.KELVIN_BROWSER_EXECUTABLE;
const browser = await chromium.launch(path ? { executablePath: path, args: ['--no-sandbox'] } : {});
const origin = process.env.KELVIN_TEST_URL ?? 'http://localhost:4173';
const labels = ['Compressor', 'Condenser', 'Metering device', 'Evaporator', 'Heat in', 'Heat out'];
const description = /Clockwise refrigerant loop/;

try {
  for (const [width, height, colorScheme, contrast] of [[320, 640, 'light', false], [390, 830, 'dark', false], [320, 640, 'dark', true]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: true, hasTouch: true, colorScheme,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference' });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(9000);
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      if (contrast) await page.addInitScript(() => localStorage.setItem('kelvin_theme_v41', '"tinted"'));
      await page.goto(origin);
      const button = (scope, name) => scope.getByRole('button', { name, exact: typeof name === 'string' });
      const insets = async () => {
        await page.addStyleTag({ content: `html:root{--safe-top:47px;--safe-bottom:34px;${width === 320 ? 'font-size:150% !important' : ''}}` });
        await page.evaluate(() => document.fonts.ready);
      };
      await insets();
      if (contrast) await page.waitForFunction(() => document.documentElement.dataset.kelvinAppearance === 'contrast');
      const checkArt = async (svg, expected = labels) => {
        await svg.scrollIntoViewIfNeeded();
        for (const name of expected) assert.equal(await svg.getByText(name, { exact: true }).count(), 1);
        const geometry = await svg.evaluate(el => {
          const box = el.viewBox.baseVal;
          const rootInverse = el.getScreenCTM().inverse();
          const nodes = [...el.querySelectorAll('text:not(:has(tspan)), tspan')].map(t => {
            const { x, y, width, height } = t.getBBox();
            const intoRoot = rootInverse.multiply(t.getScreenCTM());
            const points = [[x,y],[x+width,y],[x,y+height],[x+width,y+height]]
              .map(([px,py]) => new DOMPoint(px,py).matrixTransform(intoRoot));
            return { name:t.textContent, label:t.closest('text'), left:Math.min(...points.map(p=>p.x)), top:Math.min(...points.map(p=>p.y)),
              right:Math.max(...points.map(p=>p.x)), bottom:Math.max(...points.map(p=>p.y)) };
          });
          const inside = nodes.every(n => n.left >= box.x && n.right <= box.x + box.width
            && n.top >= box.y && n.bottom <= box.y + box.height);
          const clear = nodes.every((n, i) => nodes.slice(i + 1).every(m =>
            n.label === m.label || n.right < m.left || m.right < n.left || n.bottom < m.top || m.bottom < n.top));
          return { inside, clear, nodes:nodes.map(({label,...node})=>node) };
        });
        assert(geometry.inside && geometry.clear, JSON.stringify(geometry));
      };
      // The home entry uses the same artwork, but it is decorative beside its title.
      const preview = page.locator('.kelvin-next-up svg:has([data-cooling-loop-preview])');
      if (await preview.count()) {
        assert.equal(await preview.getAttribute('aria-hidden'), 'true');
        for (const name of labels) assert.equal(await preview.getByText(name, { exact: true }).count(), 1);
      }
      const enlarged = contrast ? await page.addStyleTag({content: 'html:root{font-size:200% !important;}'}) : null;
      await button(page, /^Chapter 5:/).first().tap();
      await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
      const lesson = page.getByRole('dialog', { name: /^Chapter 5:/ });
      const assertFirstView = async (sheet, name) => {
        const title = sheet.getByRole('heading', { name, exact: true });
        await title.waitFor();
        await page.waitForFunction(title => {
          const pane = title.closest('.kelvin-lesson-scroll');
          if (!pane) return false;
          const r = title.getBoundingClientRect(), frame = pane.getBoundingClientRect();
          return pane.scrollTop <= 1 && r.top >= frame.top - 1 && r.bottom <= frame.bottom + 1;
        },await title.elementHandle());
      };
      if (enlarged) {
        await assertFirstView(lesson, 'Cooling moves heat out');
        await button(lesson, 'See the example').tap();
        await assertFirstView(lesson, 'The inside coil picks up heat');
        await button(lesson, 'Back to the explanation').tap();
        await assertFirstView(lesson, 'Cooling moves heat out');
        await enlarged.evaluate(el => el.remove());
      }
      await checkArt(lesson.getByRole('img', { name: description }));
      if (process.env.ART_CAPTURE) await page.screenshot({ path: `/tmp/kelvin-cycle-core-${width}-${contrast}.png` });
      await button(lesson, 'See the example').tap();
      await lesson.getByRole('heading', { name: 'The inside coil picks up heat' }).waitFor();
      await button(lesson, 'Save and close').tap();
      await lesson.waitFor({ state: 'hidden' });
      const saturation = /same refrigerant’s saturation curve/;
      const axes = ['Pressure', 'Boiling temperature', 'Same refrigerant'];
      await button(page, /^Chapter 6:/).first().tap();
      await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
      const pressure = page.getByRole('dialog', { name: /^Chapter 6:/ });
      await checkArt(pressure.getByRole('img', { name: saturation }), axes);
      if (process.env.ART_CAPTURE) await page.screenshot({ path: `/tmp/kelvin-pressure-${width}-${contrast}.png` });
      if (contrast) {
        await button(pressure, 'Save and close').tap();
        await pressure.waitFor({state:'hidden'});
        const large = await page.addStyleTag({content:'html:root{font-size:200% !important;}'});
        await button(page, /^Chapter 6:/).first().tap();
        await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
        await button(pressure, 'See the example').tap();
        await assertFirstView(pressure, '55°F − 45°F = 10°F of superheat');
        await large.evaluate(el => el.remove());
      } else {
        await button(pressure, 'See the example').tap();
      }
      await pressure.getByRole('heading', {name:'55°F − 45°F = 10°F of superheat',exact:true}).waitFor();
      const chartChoice = pressure.getByRole('button', { name: /R-32 chart.*45°F/ });
      const clampChoice = pressure.getByRole('button', { name: /Pipe clamp.*55°F/ });
      const widths = await Promise.all([chartChoice.boundingBox(), clampChoice.boundingBox()]);
      assert(widths.every(box => box && box.height >= 44));
      await chartChoice.press('Enter');
      assert.equal(await chartChoice.getAttribute('aria-pressed'), 'true');
      await pressure.getByText(/Look up that pressure for R-32/).waitFor();
      await clampChoice.tap();
      assert.equal(await chartChoice.getAttribute('aria-pressed'), 'false');
      assert.equal(await clampChoice.getAttribute('aria-pressed'), 'true');
      assert.equal(await pressure.locator('[data-reading-point="clamp"][data-active="true"]').count(), 1);
      await pressure.getByText(/actual pipe temperature, not a value from the chart/).waitFor();
      await pressure.getByText('55°F − 45°F = 10°F of superheat').waitFor();
      assert(await pressure.evaluate(el => el.scrollWidth <= el.clientWidth + 1));

      await button(pressure, 'Save and close').tap();
      await pressure.waitFor({ state: 'hidden' });
      await button(page, /^Chapter 8:/).first().tap();
      await button(page.locator('dialog[open]').last(), /^(Open|Continue|Review) lesson$/).tap();
      const fittingLesson = page.getByRole('dialog', { name: /^Chapter 8:/ });
      const fitting = fittingLesson.getByRole('img', { name: /An open hose end can release gas/ });
      await checkArt(fitting, ['Open hose end', 'Gas can escape', 'Low-loss fitting', 'Valve closed']);
      assert.equal(await fitting.locator('[data-closed-valve]').count(), 1);
      if (process.env.ART_CAPTURE) await fitting.screenshot({ path: `/tmp/kelvin-fitting-${width}-${contrast}.png` });
      await button(fittingLesson, 'Save and close').tap();
      await fittingLesson.waitFor({ state: 'hidden' });
      await page.goto(origin + '/?reels=1');
      await insets();
      const feed = page.getByRole('region', { name: 'Reels', exact: true });
      await checkArt(feed.getByRole('img', { name: description }).first());
      const units = feed.getByRole('img',{name:/Two example air conditioners each hold four pounds/});
      await checkArt(units,['4 lb in each example','Window AC','Split AC','Factory sealed','Connected on site']);
      assert.equal(await units.locator('[data-certification-preview] > svg').count(),2);
      assert(await units.evaluate(svg => [...svg.querySelectorAll('text')].every(text => {
        const b = text.getBoundingClientRect();
        return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].every(icon => {
          const a = icon.getBoundingClientRect();
          return b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom;
        });
      })));
      if (process.env.ART_CAPTURE) await units.screenshot({ path: `/tmp/kelvin-equipment-cue-${width}-${contrast}.png` });
      const sections = feed.getByRole('img',{name:/Four separate closed-book sections/});
      await checkArt(sections,['Pass each section','Core','Type I','Type II','Type III','Closed-book cutoff']);
      assert.deepEqual(await sections.locator('[data-score-section]').evaluateAll(nodes=>nodes.map(n=>n.dataset.scoreSection)),
        ['Core','Type I','Type II','Type III']);
      assert.equal(await sections.getByText('18/25',{exact:true}).count(),4);
      assert(await sections.evaluate(svg => [...svg.querySelectorAll('text')].every(text => {
        const b = text.getBoundingClientRect();
        return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].every(icon => {
          const a = icon.getBoundingClientRect();
          return b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom;
        });
      })));
      if (process.env.ART_CAPTURE) await sections.screenshot({ path: `/tmp/kelvin-section-scores-${width}-${contrast}.png` });
      const pressureReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Think pressure cooker', exact: true }) });
      await checkArt(pressureReel.getByRole('img', { name: saturation }), axes);
      const manifoldReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Two dials, two jobs', exact: true }) });
      const manifold = manifoldReel.getByRole('img', { name: /Two pressure readings on an analog manifold/ });
      await checkArt(manifold, ['Two pressure readings', 'Low side', 'High side']);
      assert.equal(await manifold.locator('[data-manifold-pressure-preview]').count(), 1);
      assert(await manifold.evaluate(svg => {
        const rail = svg.closest('article').querySelector('.kelvin-reel-card-actions').getBoundingClientRect();
        return [...svg.querySelectorAll('text')].every(node => {
          const b = node.getBoundingClientRect();
          return b.right <= rail.left || b.left >= rail.right || b.bottom <= rail.top || b.top >= rail.bottom;
        });
      }));
      if (process.env.ART_CAPTURE) await manifold.screenshot({ path: `/tmp/kelvin-manifold-preview-${width}-${contrast}.png` });
      const meteringName = /High-pressure liquid enters the metering device/;
      const meterLabels = ['Metering device', 'Liquid', 'Liquid + vapor', 'High pressure', 'Low pressure'];
      for (const title of ['A drop in pressure', 'Where pressure falls', 'Why bubbles appear before the coil']) {
        const card = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
        const svg = card.getByRole('img', { name: meteringName });
        await checkArt(svg, meterLabels);
        assert.equal(await svg.locator('[data-vapor-bubbles] circle').count(), 4);
        if (process.env.ART_CAPTURE) await page.screenshot({ path: `/tmp/kelvin-meter-${width}-${contrast}.png` });
      }
      const flashReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Why bubbles appear before the coil', exact: true }) });
      await flashReel.getByText(/liquid and vapor, not just vapor/).waitFor();
      await button(flashReel, 'Check yourself').tap();
      const flashCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /Assume no heat enters through the metering device/ }) });
      await button(flashCheck, 'The refrigerant itself').tap();
      await flashCheck.getByText('That’s right.').waitFor();
      await flashCheck.getByText(/takes energy from the remaining liquid/).waitFor();
      await button(flashCheck, 'Back to reel').tap();
      await feed.getByRole('heading', { name: 'What can the remaining liquid do inside the indoor coil?' }).waitFor();
      const instrumentLabels = ['Gauge', 'Pressure', 'Pipe clamp', 'Pipe temperature'];
      for (const title of ['Clip on a thermometer', 'Why the pipe reads warmer']) {
        const card = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
        await checkArt(card.getByRole('img', { name: /A gauge reads pressure. A separate clamp grips/ }), instrumentLabels);
        if (process.env.ART_CAPTURE) await page.screenshot({ path: `/tmp/kelvin-gauge-clamp-${width}-${contrast}.png` });
      }
      const vacuumLabels = ['Compound gauge', 'in. Hg vacuum', 'Micron gauge', 'Microns, absolute'];
      for (const title of ['See what’s left', 'Use the tiny-reading gauge']) {
        const card = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: title, exact: true }) });
        const svg = card.getByRole('img', { name: /The compound gauge shows vacuum relative to the surrounding air/ });
        await checkArt(svg, vacuumLabels);
        assert.equal(await svg.getByText('µm Hg', { exact: true }).count(), 1);
        if (process.env.ART_CAPTURE) await page.screenshot({ path: `/tmp/kelvin-vacuum-gauges-${width}-${contrast}.png` });
      }
      const climate = feed.getByRole('img', { name: /The ozone layer filters incoming ultraviolet light/ });
      await checkArt(climate, ['Ozone layer', 'Filters UV', 'Greenhouse gases', 'Slow heat loss']);
      assert.equal(await climate.locator('[data-climate-effects-preview]').count(), 1);
      if (process.env.ART_CAPTURE) await climate.screenshot({ path: `/tmp/kelvin-climate-${width}-${contrast}.png` });
      const glide = feed.getByRole('img', { name: /Temperature glide at the same pressure/ });
      assert.equal(await glide.count(), 2);
      for (const art of await glide.all()) {
        await checkArt(art, ['At the same pressure', 'Temperature glide', 'Bubble point', 'Dew point', 'First bubble', 'Last drop boils off']);
        assert.equal(await art.locator('[data-blend-glide-preview]').count(), 1);
      }
      if (process.env.ART_CAPTURE) await glide.first().screenshot({ path: `/tmp/kelvin-blend-glide-${width}-${contrast}.png` });
      const columns = feed.getByRole('img', { name: /Blend P\/T chart: use the bubble-point value/ });
      assert.equal(await columns.count(), 2);
      const columnLabels = ['Blend P/T chart', 'Bubble', 'Dew', 'Liquid line', 'Vapor line', 'For subcooling', 'For superheat'];
      for (const svg of await columns.all()) {
        await checkArt(svg, columnLabels);
        assert.equal(await svg.locator('[data-blend-column-preview]').count(), 1);
      }
      if (process.env.ART_CAPTURE) await columns.first().screenshot({ path: '/tmp/kelvin-blend-columns-' + width + '-' + contrast + '.png' });
      const dewReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Which number goes with vapor?', exact: true }) });
      await dewReel.getByText(/superheat is 9°F/).waitFor();
      await button(dewReel, 'Diagram').tap();
      const dewSheet = page.getByRole('dialog', { name: 'Study diagram' });
      await checkArt(dewSheet.getByRole('img', { name: /Blend P\/T chart/ }), columnLabels);
      await dewSheet.getByRole('button', { name: /close/i }).tap();
      await dewSheet.waitFor({ state: 'hidden' });
      await button(dewReel, 'Check yourself').tap();
      const dewCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /bubble is 35°F and dew is 40°F/ }) });
      await button(dewCheck, '11°F').tap();
      await dewCheck.getByText('Not quite.').waitFor();
      await button(dewCheck, '6°F').tap();
      await dewCheck.getByText('That’s right.').waitFor();
      await button(dewCheck, 'Back to reel').tap();
      await dewReel.getByRole('heading', { name: 'Which number goes with vapor?' }).waitFor();
      const shelf = feed.getByRole('img', { name: /At 70°F, the ESCO chart lists different saturation pressures/ });
      const shelfLabels = ['Both at 70°F', 'Saturation pressure', 'R-134a', 'R-22', '71.1 psig', '121 psig'];
      await checkArt(shelf, shelfLabels);
      assert.equal(await shelf.locator('[data-same-temp-pressure-preview]').count(), 1);
      if (process.env.ART_CAPTURE) await shelf.screenshot({ path: `/tmp/kelvin-saturation-comparison-${width}-${contrast}.png` });
      const oil = feed.getByRole('img', { name: /Same POE oil in two bottles/ });
      await checkArt(oil, ['Same POE oil', 'Open', 'Capped', 'Absorbs moisture', 'Limits exposure']);
      assert.equal(await oil.locator('[data-open-oil] path').count(), 2);
      assert.equal(await oil.locator('[data-capped-oil] path').count(), 3);
      if (process.env.ART_CAPTURE) await oil.screenshot({ path: `/tmp/kelvin-oil-moisture-${width}-${contrast}.png` });
      const recovery = feed.getByRole('img', { name: /Recovery flow: refrigerant leaves the appliance/ });
      for (const art of await recovery.all()) {
        await checkArt(art, ['Recover the refrigerant', 'Appliance', 'Recovery', 'Reusable', 'Refrigerant inside', 'machine', 'cylinder']);
        for (const part of ['source', 'transfer', 'storage']) assert.equal(await art.locator(`[data-recovery-${part}]`).count(), 1);
      }
      assert(await recovery.count() > 0);
      if (process.env.ART_CAPTURE) await recovery.first().screenshot({ path: `/tmp/kelvin-recovery-flow-${width}-${contrast}.png` });
      const vent = feed.getByRole('img', { name: /Adding nitrogen leaves regulated refrigerant/ });
      await checkArt(vent, ['Adding nitrogen', 'Before', 'After', 'Refrigerant', 'Refrigerant + N₂', 'Venting ban still applies']);
      assert.equal(await vent.locator('[data-venting-mix-preview]').count(), 1);
      if (process.env.ART_CAPTURE) await vent.screenshot({ path: `/tmp/kelvin-venting-mix-${width}-${contrast}.png` });
      const jobs = feed.getByRole('img', { name: /Three different jobs: recovery collects/ });
      await checkArt(jobs, ['Three different jobs', 'Recover', 'Recycle', 'Reclaim', 'Collect', 'Clean for reuse', 'Verify purity']);
      assert.equal(await jobs.locator('[data-job]').count(), 3);
      if (process.env.ART_CAPTURE) await jobs.screenshot({ path: `/tmp/kelvin-three-jobs-${width}-${contrast}.png` });
      const trend = feed.getByRole('img', { name: /Standing vacuum trend in microns/ });
      assert.equal(await trend.count(), 2);
      for (const svg of await trend.all()) {
        await checkArt(svg, ['Microns', 'Time', 'Keeps rising', 'Possible leak', 'Levels off', 'Possible moisture', 'Clues, not proof']);
        assert.equal(await svg.locator('[data-standing-vacuum-preview]').count(), 1);
      }
      if (process.env.ART_CAPTURE) await trend.first().screenshot({ path: `/tmp/kelvin-standing-vacuum-${width}-${contrast}.png` });
      const markReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'A warning isn’t a gas name', exact: true }) });
      const markName = /A red service mark warns of flammability/;
      const markLabels = ['Service point', 'Nameplate', 'Refrigerant ID', 'Service mark', 'Flammability warning'];
      const markArt = markReel.getByRole('img', { name: markName });
      await checkArt(markArt, markLabels);
      assert.equal(await markArt.locator('[data-service-mark-nameplate]').count(), 1);
      assert.equal(await markArt.locator('[data-service-mark-red]').count(), 1);
      assert.equal(await markArt.locator('[data-service-mark-limit]').count(), 0);
      assert(await markArt.evaluate(el => {
        const rail = el.closest('article')?.querySelector('.kelvin-reel-card-actions')?.getBoundingClientRect();
        return [...el.querySelectorAll('text')].every(node => {
          const b = node.getBoundingClientRect();
          return b.height >= 11 && (!rail || b.right <= rail.left || b.left >= rail.right || b.bottom <= rail.top || b.top >= rail.bottom);
        });
      }));
      if (process.env.ART_CAPTURE) await markArt.screenshot({ path: `/tmp/kelvin-service-mark-${width}-${contrast}.png` });
      const diagramButton = button(markReel,'Diagram');
      await diagramButton.tap();
      const markSheet = page.getByRole('dialog',{name:'Study diagram',exact:true});
      await checkArt(markSheet.getByRole('img',{name:markName}),markLabels);
      await button(markSheet,'Close Study diagram').tap();
      await button(markReel,'Check yourself').tap();
      const markCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /You find a red marking on a service tube/ }) });
      await button(markCheck,'Equipment nameplate').tap();
      await markCheck.getByText('That’s right.').waitFor();
      await button(markCheck,'Back to reel').tap();
      const cylinderReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Why leave room in the tank?', exact: true }) });
      const cylinderName = /same amount of refrigerant takes up more room when warmer/i;
      const cylinderLabels = ['Same amount of refrigerant', 'Cooler', 'Warmer', 'Heat'];
      const cylinder = cylinderReel.getByRole('img', { name: cylinderName });
      await checkArt(cylinder, cylinderLabels);
      assert(await cylinder.evaluate(svg => {
        const levels = [...svg.querySelectorAll('[data-expansion-level]')];
        const rail = svg.closest('article')?.querySelector('.kelvin-reel-card-actions')?.getBoundingClientRect();
        const a = levels[0]?.getBoundingClientRect();
        const b = levels[1]?.getBoundingClientRect();
        return levels.length === 2 && b.top < a.top - 3 &&
          [...svg.querySelectorAll('text')].every(node => {
            const r = node.getBoundingClientRect();
            return !rail || r.right <= rail.left || r.left >= rail.right || r.bottom <= rail.top || r.top >= rail.bottom;
          });
      }));
      if (process.env.ART_CAPTURE) await cylinder.screenshot({ path: `/tmp/kelvin-expansion-${width}-${contrast}.png` });
      await button(cylinderReel,'Diagram').tap();
      const cylinderSheet = page.getByRole('dialog',{name:'Study diagram',exact:true});
      await checkArt(cylinderSheet.getByRole('img',{name:cylinderName}),cylinderLabels);
      await button(cylinderSheet,'Close Study diagram').tap();
      await button(cylinderReel,'Check yourself').tap();
      const tankCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /Why should a recovery cylinder never be filled to the brim/ }) });
      await button(tankCheck,'The liquid needs room to expand when it warms').tap();
      await tankCheck.getByText('That’s right.').waitFor();
      await button(tankCheck,'Back to reel').tap();
      const gasReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Warmer gas, same space', exact: true }) });
      const gasName = /same amount of ideal gas takes up the same volume/i;
      const fixedLabels = ['Same gas amount and volume', '300 K', '100 kPa', '330 K', '110 kPa'];
      const gasArt = gasReel.getByRole('img', { name: gasName });
      await checkArt(gasArt, fixedLabels);
      await gasReel.getByText(/absolute pressure rises by 10%/).waitFor();
      if (process.env.ART_CAPTURE) await gasArt.screenshot({ path: `/tmp/kelvin-fixed-volume-${width}-${contrast}.png` });
      await button(gasReel,'Diagram').tap();
      const gasSheet = page.getByRole('dialog',{name:'Study diagram',exact:true});
      await checkArt(gasSheet.getByRole('img',{name:gasName}),fixedLabels);
      await button(gasSheet,'Close Study diagram').tap();
      const priorScore = await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1'));
      await button(gasReel,'Check yourself').tap();
      const gasCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /^Now the same amount of ideal gas/ }) });
      await button(gasCheck,'It rises by 10%').tap();
      await gasCheck.getByText(/temperature and volume factors cancel/).waitFor();
      await button(gasCheck,'It stays the same').tap();
      await gasCheck.getByText('That’s right.').waitFor();
      assert.equal(await page.evaluate(() => localStorage.getItem('kelvin_study_scores_v1')),priorScore);
      await button(gasCheck,'Back to reel').tap();
      const waterReel = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Why the cold coil drips', exact: true }) });
      const waterName = /refrigerant boils inside the tubing while water vapor/;
      const waterLabels = ['Refrigerant boils inside', 'Room air', 'Water forms outside'];
      const waterArt = waterReel.getByRole('img', { name: waterName });
      await checkArt(waterArt, waterLabels);
      assert.equal(await waterArt.locator('[data-coil-condensate] path').count(),3);
      assert(await waterArt.evaluate(svg => [...svg.querySelectorAll('text')].every(text => {
        const b = text.getBoundingClientRect();
        return [...svg.closest('article').querySelectorAll('.kelvin-reel-card-actions button svg')].every(icon => {
          const a = icon.getBoundingClientRect();
          return b.right <= a.left || b.left >= a.right || b.bottom <= a.top || b.top >= a.bottom;
        });
      })));
      if (process.env.ART_CAPTURE) await waterArt.screenshot({ path: `/tmp/kelvin-coil-water-${width}-${contrast}.png` });
      await button(waterReel,'Diagram').tap();
      const waterSheet = page.getByRole('dialog',{name:'Study diagram',exact:true});
      await checkArt(waterSheet.getByRole('img',{name:waterName}),waterLabels);
      await button(waterSheet,'Close Study diagram').tap();
      await button(waterReel,'Check yourself').tap();
      const waterCheck = feed.getByRole('article').filter({ has: page.getByRole('heading', { name: /^The room air’s dew point is 58/ }) });
      await button(waterCheck,'The 62°F surface').tap();
      await waterCheck.getByText(/This is the air’s dew point, not a refrigerant chart reading/).waitFor();
      await button(waterCheck,'The 54°F surface').tap();
      await waterCheck.getByText('That’s right.').waitFor();
      await button(waterCheck,'Back to reel').tap();
      const safety = feed.getByRole('img', { name: /Reading A2L/ });
      assert.equal(await safety.count(), 2);
      for (let i = 0; i < 2; i++) {
        const art = safety.nth(i);
        await checkArt(art, ['A', '2L', 'Toxicity', 'Flammability', 'Lower toxicity', 'Slow flame spread']);
        assert.equal(await art.locator('[data-safety-code-preview]').count(), 1);
        if (process.env.ART_CAPTURE) await art.screenshot({ path: `/tmp/kelvin-safety-${width}-${contrast}-${i}.png` });
      }
      const source = feed.getByRole('img', { name: /Grill fuel is not refrigerant-grade/ });
      assert(await source.count() > 0);
      for (const art of await source.all()) {
        await checkArt(art, ['R-290', 'Grill fuel', 'Refrigerant', 'Not refrigerant-grade', 'Match nameplate']);
        assert.equal(await art.locator('[data-grill-silhouette]').count(), 1);
        assert.equal(await art.locator('[data-refrigerant-cylinder]').count(), 1);
        const inRail = await art.evaluate(svg => {
          const rail = svg.closest('article')?.querySelector('.kelvin-reel-card-actions');
          if (!rail) return false;
          const {left, right, top, bottom} = rail.getBoundingClientRect();
          return [...svg.querySelectorAll('text')].some(node => {
            const b = node.getBoundingClientRect();
            return b.right > left && b.left < right && b.bottom > top && b.top < bottom;
          });
        });
        assert.equal(inRail, false, 'Reel controls do not cover the labels');
      }
      if (process.env.ART_CAPTURE) await source.first().screenshot({ path: `/tmp/kelvin-source-gas-${width}-${contrast}.png` });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.deepEqual(errors, []);
      console.log(`PASS ${width}px ${contrast ? 'Contrast' : colorScheme}: shared Core and Reels diagram, readable labels and saved lesson navigation`);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
