import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSE_MISSIONS } from '../src/courseMissions.js';
import { CORE_BENCH_SCENES } from '../src/coreBenchScenes.js';

test('every mission outside the three earlier bench pilots has a two-phase scene', () => {
  const earlierPilots = new Set(['ch5', 'ch6', 'ch7']);
  assert.deepEqual(Object.keys(CORE_BENCH_SCENES),
    Object.keys(COURSE_MISSIONS).filter(id => !earlierPilots.has(id)));
  for (const [id, cue] of Object.entries(CORE_BENCH_SCENES)) {
    assert.ok(cue.title && cue.action && cue.setup, id);
    assert.equal(cue.before.length, cue.after.length, id);
    assert.notDeepEqual(cue.before, cue.after, id);
  }
});
