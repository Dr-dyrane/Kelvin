import assert from 'node:assert/strict';
import test from 'node:test';
import { PT_REFERENCE, PT_REFERENCE_COUNT, PT_REFERENCE_GASES, ptReferenceRows } from '../src/ptReferenceSeries.js';
import { REFRIGERANTS } from '../src/refrigerants.js';

test('all catalog refrigerants are discoverable without inventing saturation data', () => {
  assert.equal(REFRIGERANTS.length, 28);
  assert.equal(PT_REFERENCE_COUNT, 18);
  assert.equal(PT_REFERENCE_GASES.length, 30);
  assert.ok(REFRIGERANTS.every(({ ref }) => PT_REFERENCE_GASES.includes(ref)));
  assert.deepEqual(PT_REFERENCE_GASES.filter(gas => !PT_REFERENCE[gas]),
    ['R-11', 'R-502', 'R-422B', 'R-448A', 'R-454A', 'R-454C', 'R-170', 'R-290', 'R-600', 'R-717', 'R-1336mzz(Z)', 'R-1224yd(Z)']);
  assert.deepEqual(ptReferenceRows('R-717'), []);
  assert.ok(ptReferenceRows('R-409A').length);
  assert.ok(ptReferenceRows('R-1233zd(E)').length);
});

test('reference preserves chart units, gaps, and separate blend readings', () => {
  const at = (gas, temp) => ptReferenceRows(gas).find(row => row.temp === temp).readings;
  assert.equal(at('R-32', 45)[0].reading.label, '133.0 psig');
  assert.deepEqual(at('R-454B', 45).map(x => [x.phase, x.reading.label]), [['Bubble', '123.1 psig'], ['Dew', '117.8 psig']]);
  assert.equal(at('R-12', -40)[0].reading.label, '11.0 in Hg vacuum');
  assert.ok(at('R-12', -40)[0].reading.gaugeEquivalent < 0);
  assert.equal(at('R-123', -40)[0].reading, null);
});

test('R-448A has a sourced impact entry without invented exam pressures', () => {
  const gas = REFRIGERANTS.find(({ ref }) => ref === 'R-448A');
  assert.equal(gas.gwpNum, 1387);
  assert.match(gas.rule, /AR4.*1,273.*AR5/);
  assert.deepEqual(ptReferenceRows('R-448A'), []);
});
