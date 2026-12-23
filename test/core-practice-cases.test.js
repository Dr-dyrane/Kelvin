import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { selectSearchHits } from '../src/studySelectors.js';

test('new Core practice has 218 unique original cases across chapters 1–16', () => {
  assert.equal(CORE_CASES.length, 218);
  assert.equal(new Set(CORE_CASES.map(q => q.id)).size, 218);
  assert.equal(new Set(CORE_CASES.map(q => q.stem)).size, 218);
  assert.deepEqual([...new Set(CORE_CASES.map(q => q.chNum))].sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i + 1));
  for (const item of CORE_CASES) {
    assert.equal(item.opts.length, 4);
    assert.equal(new Set(item.opts).size, 4);
    assert.equal(shuffleDet(item.opts, item.id).find(x => x.ok).item, item.opts[0]);
    assert.ok(['www.epa.gov', 'www.ecfr.gov', 'www.ashrae.org', 'handbook.ashrae.org', 'terminology.ashrae.org', 'www.se.com', 'openstax.org', 'media.defense.gov', 'www.energy.gov', 'www1.eere.energy.gov', 'www.nist.gov', 'resources.fieldpiece.com', 'www.fieldpiece.com', 'www.fluke.com', 'www.parker.com', 'www.navsea.navy.mil', 'www.trane.com', 'trace3dplus.help.trane.com', 'www.asr.science.energy.gov', 'forane.arkema.com', 'www.danfoss.com', 'www.carrier.com', 'www.osha.gov', 'www.copeland.com', 'escostrapifiles.blob.core.windows.net'].includes(new URL(item.source.url).hostname));
  }
});

test('new cases are searchable without adding them to the closed-book Proctor bank', () => {
  assert.equal(EXAM_BANK.length, 44);
  assert.equal(selectSearchHits('Exam Qs', 'local barometer reads 12', true)[0]?.id, 'core-case-30');
  assert.equal(selectSearchHits('Exam Qs', 'each absorbs 60 BTU', true)[0]?.id, 'core-case-31');
  assert.equal(selectSearchHits('Exam Qs', 'sunlight warms a concrete floor', true)[0]?.id, 'core-case-32');
  assert.equal(selectSearchHits('Exam Qs', 'a freezer turns 3 lb', true)[0]?.id, 'core-case-33');
  assert.equal(selectSearchHits('Exam Qs', 'suction pipe measures 12', true)[0]?.id, 'core-case-34');
  assert.equal(selectSearchHits('Exam Qs', 'training chamber’s vacuum log', true)[0]?.id, 'core-case-35');
  assert.equal(selectSearchHits('Exam Qs', 'a lab ice sample weighs', true)[0]?.id, 'core-case-36');
  assert.equal(selectSearchHits('Exam Qs', 'a clamp at the evaporator outlet reads', true)[0]?.id, 'core-case-37');
  assert.equal(selectSearchHits('Exam Qs', '144 BTU/h heater melts', true)[0]?.id, 'core-case-38');
  assert.equal(selectSearchHits('Exam Qs', 'a pound of dry air', true)[0]?.id, 'core-case-39');
  assert.equal(selectSearchHits('Exam Qs', 'the indoor coil absorbs heat', true)[0]?.id, 'core-case-40');
  assert.equal(selectSearchHits('Exam Qs', 'a training vessel stays at 13', true)[0]?.id, 'core-case-41');
  assert.equal(selectSearchHits('Exam Qs', 'two sealed lab vessels', true)[0]?.id, 'core-case-42');
  assert.equal(selectSearchHits('Exam Qs', 'sealed dry air warms', true)[0]?.id, 'core-case-43');
  assert.equal(EXAM_BANK.some(q => q.id.startsWith('core-case-')), false);
  assert.equal(selectSearchHits('Exam Qs', 'laboratory absolute-pressure sensor', true)[0]?.title, CORE_CASES[6].stem);
});

test('lesson topic terms find original practice without the question wording', () => {
  const topics = new Map([
    ['gauge zero', ['core-case-41']],
    ['heat rejection', ['core-case-40', 'reference-circuit-i-forced-draft', 'reference-ii-condenser-reclaim-dry-excluded']],
    ['saturation pressure', ['core-case-59', 'core-case-42', 'reference-iii-refrigerant-class-boundary', 't2-study-overlap-retrofit']],
    ['latent heat of fusion', ['core-case-33', 'core-case-36']],
    ['specific heat', ['core-case-98', 'core-case-152', 'core-case-31', 'core-case-39']],
    ['temperature difference', ['core-case-54', 'core-case-116', 'core-case-117', 'core-case-34', 'reference-ii-feed-visual-proof', 'reference-depth-iii-waterside-delta']],
    ['absolute temperature', ['core-case-101', 'core-case-124', 'core-case-43']],
    ['coil dehumidification', ['core-case-44']],
    ['cooling capacity over time', ['core-case-45']],
  ]);
  for (const [topic, ids] of topics) {
    assert.deepEqual(selectSearchHits('Exam Qs', topic, true).map(({id}) => id), ids);
  }
});

test('fixed-volume gas practice uses absolute temperature and pressure', () => {
  const q = CORE_CASES.find(({ id }) => id === 'core-case-43');
  const answer = Math.round(100 * (40 + 273.15) / (20 + 273.15));
  assert.equal(q.opts[0], `About ${answer} kPa.`);
  assert.match(q.trap, /temperature in kelvins, not °C/);
});

test('classroom clues are searchable and quoted from original practice stems', () => {
  const topics = ['vapor pump', 'scroll compressor', 'fixed orifice', 'heat intensity', 'cubic feet'];
  for (const [i, term] of topics.entries()) {
    const id = `core-case-${64 + i}`;
    const q = CORE_CASES.find(item => item.id === id);
    assert.ok(q.stem.includes(q.cue));
    assert.ok(selectSearchHits('Exam Qs', term, true).some(hit => hit.id === id));
    assert.ok(!EXAM_BANK.some(item => item.id === id));
  }
});
