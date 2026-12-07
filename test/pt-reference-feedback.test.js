import assert from 'node:assert/strict';
import test from 'node:test';
import { EXAM_BANK } from '../src/examBank.js';
import { CHAPTERS } from '../src/syllabus.js';
import { ESCO_PT_TABLES } from '../src/escoPt2026.js';

test('Chapter 6 assessment feedback agrees with its P/T chart without replacing the lesson example', () => {
  const item = EXAM_BANK.find(({ id }) => id === 'q_ch6');
  const chapter = CHAPTERS.find(({ num }) => num === 6);
  const table = ESCO_PT_TABLES.find(({ columns }) => columns.includes('R-32'));
  const temp = 45;
  const row = table.rows.find(([value]) => value === temp);
  const pressure = row[table.columns.indexOf('R-32') + 1];
  assert.ok(item.stem.startsWith('Using the P/T chart'));
  assert.ok(item.trap.includes(pressure + ' psig'));
  assert.ok(item.trap.includes(temp + '°F'));
  assert.ok(item.opts[0].includes(temp + '°F'));
  assert.ok(chapter.qStem.startsWith('Using Figure 2'));
  assert.ok(chapter.trap.includes('133.1 psig'));
  assert.ok(!item.trap.includes('133.1'));
});
