import assert from 'node:assert/strict';
import test from 'node:test';
import { RECOVERY_COLUMNS, RECOVERY_ROWS, RECOVERY_WORKED_CELL, RECOVERY_PRACTICE, TYPE_II_RECOVERY } from '../src/typeTwoRecovery.js';
import { normalizeTypeLessonDraft, openTypeLessonDraft } from '../src/typeLessonDraft.js';
import { ALL_TYPE_PRACTICE } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';

test('the excerpt preserves the modern Table 1 rows and inclusive split', () => {
  assert.deepEqual(RECOVERY_COLUMNS, ['Under 200 lb', '200 lb or more']);
  assert.deepEqual(RECOVERY_ROWS.map(row => row.cells.map(cell => cell.vacuum)), [[0, 10], [10, 15]]);
  assert.equal(RECOVERY_WORKED_CELL, RECOVERY_ROWS[0].cells[0].id);
  assert.match(UNIVERSAL_LESSONS['Type II'].lessons.find(l => l.id === TYPE_II_RECOVERY).prompt, /240 lb/);
  assert.match(ALL_TYPE_PRACTICE['Type II'].find(q => q.id === RECOVERY_PRACTICE).stem, /medium-pressure.*210 lb/);
});

test('a cell selection round-trips without reinterpreting legacy recovery drafts', () => {
  const seed = { section: 'Type II', lessonId: TYPE_II_RECOVERY };
  const old = normalizeTypeLessonDraft({ ...seed, active: true, stage: 'check', selected: 1, optionOrder: [2, 0, 1] });
  assert.equal(old.active, true);
  assert.equal(old.selected, 1);
  assert.deepEqual(old.optionOrder, [2, 0, 1]);
  const draft = normalizeTypeLessonDraft({ ...seed, prediction: 'medium-over' });
  assert.equal(draft.active, true);
  assert.deepEqual(openTypeLessonDraft(draft, seed.section, seed.lessonId), draft);
  assert.equal(normalizeTypeLessonDraft({ ...seed, prediction: 'window' }).active, false);
});
