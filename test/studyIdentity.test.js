import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFRIGERANTS } from '../src/refrigerants.js';
import { LAB_IDENTITIES, REFRIGERANT_FILTER_IDENTITIES, STUDY_IDENTITY, refrigerantIdentity, safetyClass, searchIdentity } from '../src/studyIdentity.js';

test('each refrigerant shares a registered identity across Chart and Search', () => {
  for (const ref of REFRIGERANTS) {
    const id = refrigerantIdentity(ref.family);
    assert.notEqual(id, 'refrigerant', ref.family);
    assert.equal(searchIdentity({ kind: 'ref', ref }), id);
    assert.ok(STUDY_IDENTITY[id]);
    assert.ok(STUDY_IDENTITY[safetyClass(ref.ashrae).identity]);
  }
  assert.equal(refrigerantIdentity('unknown'), 'refrigerant');
  assert.equal(searchIdentity({ kind: 'q' }), 'question');
  assert.equal(searchIdentity({ kind: 'ch' }), 'chapter');
});

test('Lab, safety, and family identities use the governed palette', () => {
  for (const identity of Object.values(LAB_IDENTITIES)) assert.ok(STUDY_IDENTITY[identity]);
  for (const [glyph, tone] of Object.values(STUDY_IDENTITY)) {
    assert.ok(glyph);
    assert.ok(['blue', 'emerald', 'amber', 'violet', 'red', 'neutral'].includes(tone));
  }
  assert.equal(STUDY_IDENTITY[safetyClass('A3').identity][1], 'red');
  assert.notEqual(STUDY_IDENTITY[refrigerantIdentity('HC')][1], 'red');
});

test('Chart filters match category glyphs without confusing family with safety', () => {
  for (const identity of Object.values(REFRIGERANT_FILTER_IDENTITIES)) assert.ok(STUDY_IDENTITY[identity]);
  for (const family of ['HFC', 'HFO', 'CFC/HCFC']) {
    assert.equal(REFRIGERANT_FILTER_IDENTITIES[family], refrigerantIdentity(family));
  }
  assert.equal(REFRIGERANT_FILTER_IDENTITIES.A2L, safetyClass('A2L').identity);
  assert.equal(REFRIGERANT_FILTER_IDENTITIES.A3, safetyClass('A3').identity);
});

test('practice meaning is consistent and never substitutes for the glyph', () => {
  assert.deepEqual(STUDY_IDENTITY.round, ['Zap', 'violet', 'practice']);
  assert.deepEqual(STUDY_IDENTITY.lessonReview, ['RotateCcw', 'amber', 'revisit']);
  assert.deepEqual(STUDY_IDENTITY.lessonRemembered, ['Check', 'emerald', 'earned']);
  assert.deepEqual(STUDY_IDENTITY.badgeEarned, ['Award', 'emerald', 'earned']);
  assert.deepEqual(STUDY_IDENTITY.badge, ['Award', 'neutral']);
  assert.equal(STUDY_IDENTITY[LAB_IDENTITIES.pt][1], 'blue');
});
