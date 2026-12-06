import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFRIGERANTS } from '../src/refrigerants.js';
import { LAB_IDENTITIES, STUDY_IDENTITY, refrigerantIdentity, safetyClass, searchIdentity } from '../src/studyIdentity.js';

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
    assert.ok(['blue', 'emerald', 'amber', 'violet', 'red'].includes(tone));
  }
  assert.equal(STUDY_IDENTITY[safetyClass('A3').identity][1], 'red');
  assert.notEqual(STUDY_IDENTITY[refrigerantIdentity('HC')][1], 'red');
});
