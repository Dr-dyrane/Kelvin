import assert from 'node:assert/strict';
import test from 'node:test';
import { illustrationFor, MISSION_ILLUSTRATION, ROUND_ILLUSTRATION, SATURATION_COMPARISON, SATURATION_COMPARISON_F } from '../src/illustrationCatalog.js';
import { getStoryCollections } from '../src/storyCollections.js';
import { COURSE_MISSIONS } from '../src/courseMissions.js';

test('every mission and training surface art reference resolves to described artwork', () => {
  assert.deepEqual(Object.keys(MISSION_ILLUSTRATION), Object.keys(COURSE_MISSIONS));
  const storyIds = getStoryCollections(true).flatMap(deck => deck.items.map(item => item[3])).filter(Boolean);
  const ids = [...Object.values(MISSION_ILLUSTRATION), ...Object.values(ROUND_ILLUSTRATION), ...storyIds];
  assert(ids.length > 30);
  for (const id of ids) {
    const art = illustrationFor({ id });
    assert(art && art.length === 4 && art.every(value => typeof value === 'string' && value.length > 0), id);
  }
  assert.equal(illustrationFor({ chapter: 2 }), illustrationFor({ id: 'c2_2' }));
  assert.equal(illustrationFor({ id: 'not-a-diagram' }), undefined);
});

test('the shelf example compares two pure refrigerants at the same ESCO saturation temperature', () => {
  assert.equal(SATURATION_COMPARISON_F, 70);
  assert.deepEqual(SATURATION_COMPARISON, [
    { gas: 'R-134a', label: '71.1 psig' },
    { gas: 'R-22', label: '121 psig' },
  ]);
});
