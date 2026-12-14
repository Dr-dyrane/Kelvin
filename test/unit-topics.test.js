import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unitTopics } from '../src/unitTopics.js';
import { CORE_PATH } from '../src/syllabus.js';

test('unit menus include every chapter in order, with the same destinations in both lenses', () => {
  const units = ['u1','u2','u3','u4','u5'];
  const ids = unit => unit.lessons.map(item => item.id);
  assert.deepEqual(units.flatMap(unit => ids(unitTopics(unit))), CORE_PATH.map(ch => ch.id));
  for (const unit of units) {
    const learn = unitTopics(unit), exam = unitTopics(unit, 'exam');
    assert.deepEqual(ids(learn), ids(exam));
    assert.ok(learn.lessons.every(item => item.identity && item.title && item.number > 1));
  }
  assert.deepEqual(ids(unitTopics('u3')), ['ch9','ch10','ch11']);
  assert.equal(unitTopics('missing'), null);
});

test('guided cycle and gauges cannot inherit the interactive toggle', () => {
  const cycle = readFileSync(new URL('../src/CycleStage.jsx', import.meta.url), 'utf8');
  assert.match(cycle, /chapter === 7 \? 'gauge' : 'loop'/);
  assert.match(cycle, /const view = fixedView \? chapterView : interactiveView/);
});
