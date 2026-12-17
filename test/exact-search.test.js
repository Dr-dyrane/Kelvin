import test from 'node:test';
import assert from 'node:assert/strict';
import { shuffleDet } from '../src/examBank.js';
import { selectRefrigerants, selectSearchHits } from '../src/studySelectors.js';
import { answeredIncorrectCoreIds, CORE_DRILLS, corePracticePool, findCoreDrillLaunch } from '../src/coreDrills.js';

import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';
import { TYPE_TWO_STUDY_CASES } from '../src/typeTwoStudyCases.js';

test('Core question search shows stems without hints and launches the matching question, not the first topic item', () => {
  const hits = selectSearchHits('Exam Qs', ' laboratory absolute-pressure sensor ', true);
  assert.equal(hits.length, 1);
  const hit = hits[0];
  assert.equal(hit.id, 'core-case-7');
  assert.equal(hit.kind, 'q');
  assert.deepEqual(Object.keys(hit).sort(), ['badge', 'dom', 'id', 'kind', 'title']);
  const launch = findCoreDrillLaunch(hit.id);
  assert.equal(launch.domain, 'Cycle & Gauges');
  assert.ok(launch.index > 0);
  assert.equal(corePracticePool(launch.domain)[launch.index].stem, hit.title);
});

test('every searchable Core question has one stable identity and an exact pool position', () => {
  assert.equal(new Set(CORE_DRILLS.map(({ id }) => id)).size, CORE_DRILLS.length);
  for (const question of CORE_DRILLS) {
    const launch = findCoreDrillLaunch(question.id);
    assert.equal(corePracticePool(launch.domain)[launch.index], question);
  }
  assert.equal(findCoreDrillLaunch('missing-id'), null);
});

test('post-Core review identifies answered mistakes only, excluding skipped and correct answers', () => {
  const seed = 42;
  const [wrong, right, skipped] = CORE_DRILLS;
  const answers = {
    [wrong.id]: shuffleDet(wrong.opts, `${wrong.id}_${seed}`).findIndex((choice) => !choice.ok),
    [right.id]: shuffleDet(right.opts, `${right.id}_${seed}`).findIndex((choice) => choice.ok),
  };
  const review = answeredIncorrectCoreIds([wrong, right, skipped], answers, seed);
  assert.deepEqual(review, [wrong.id]);
  assert.deepEqual(corePracticePool('Focus', review), [wrong]);
});

test('search and Chart accept refrigerant designations without a hyphen', () => {
  for (const [canonical, variants] of [
    ['R-22', ['r22', ' R22 ', 'R 22', 'R‑22', 'R – 22']],
    ['R-454B', ['r454b', 'R 454B']],
    ['R-1234ze(E)', ['r1234ze(e)', 'R 1234ze(E)']],
  ]) {
    for (const query of variants) {
      for (const human of [true, false]) {
        for (const scope of ['All', 'Gases']) {
          const hits = selectSearchHits(scope, query, human).filter(({ kind }) => kind === 'ref');
          assert.deepEqual(hits, selectSearchHits(scope, canonical, human).filter(({ kind }) => kind === 'ref'), query);
          assert.ok(hits.some(({ kind, ref }) => kind === 'ref' && ref.ref === canonical), query);
        }
      }
      const chart = selectRefrigerants('All', query);
      assert.deepEqual(chart, selectRefrigerants('All', canonical), query);
      assert.ok(chart.some(({ ref }) => ref === canonical), query);
    }
  }
  assert.equal(selectRefrigerants('A2L', 'r22').some(({ ref }) => ref === 'R-22'), false);
  assert.deepEqual(selectSearchHits('Gases', 'not-a-refrigerant', true), []);
  assert.equal(selectRefrigerants('All', 'ammonia')[0]?.ref, 'R-717');
});

test('refrigerant formula lookup accepts keyboard digits and chemical subscripts', () => {
  for (const [ref, variants] of [['R-744', ['CO2', 'co₂']], ['R-717', ['NH3', 'nh₃']]]) {
    for (const query of variants) {
      assert.deepEqual(selectSearchHits('Gases', query, true).map(({ title }) => title), [ref]);
      assert.deepEqual(selectRefrigerants('All', query).map(gas => gas.ref), [ref]);
    }
  }
});

test('All search finds the exact Reel in either vocabulary without inserting it in other categories', () => {
  const id = 'reel-water-on-the-cold-coil';
  for (const query of ['Why the cold coil drips', 'water on the cold coil', 'air dew point', 'Air-side condensation at the evaporator']) {
    assert.equal(selectSearchHits('All', query, true).find(hit => hit.kind === 'reel')?.id, id);
    assert.equal(selectSearchHits('All', query, false).find(hit => hit.kind === 'reel')?.title, 'Air-side condensation at the evaporator');
    for (const scope of ['Gases', 'Chapters', 'Exam Qs']) {
      assert.ok(!selectSearchHits(scope, query, true).some(hit => hit.kind === 'reel'));
    }
  }
  assert.equal(selectSearchHits('All', 'why the cold coil drips?', true)[0].id, id);
  assert.ok(!selectSearchHits('All', '', true).some(hit => hit.kind === 'reel'));
});


test('all 25 supplemental Type II cases open their exact study question without exposing exam banks or hints', () => {
  const section = 'Type II';
  const ids = new Set(TYPE_TWO_STUDY_CASES.map(({ id }) => id));
  assert.equal(ids.size, 25);
  for (const { id, stem } of TYPE_TWO_STUDY_CASES) {
    for (const scope of ['All', 'Exam Qs']) {
      const hits = selectSearchHits(scope, stem, true).filter(item => item.kind === 'q');
      assert.deepEqual(hits, [{ kind: 'q', id, dom: section, badge: section, title: stem }]);
    }
    assert.equal(TYPE_STUDY_PRACTICE[section][exactTypePracticeIndex(section,id)].stem, stem);
    assert.ok(!Object.values(ALL_TYPE_PRACTICE).flat().some(item => item.id === id));
  }
  assert.ok(!selectSearchHits('Exam Qs', '', true).some(item => ids.has(item.id)));
  for (const item of Object.values(ALL_TYPE_PRACTICE).flat()) {
    assert.ok(!selectSearchHits('Exam Qs', item.stem, true).some(hit => hit.id === item.id));
  }
});

test('the printed R-422B row resolves separately from R-422D', () => {
  assert.deepEqual(selectSearchHits('Gases', 'r422b', true).map(hit => hit.title), ['R-422B']);
  assert.deepEqual(selectSearchHits('Gases', 'r422d', true).map(hit => hit.title), ['R-422D']);
  assert.match(selectRefrigerants('All', 'r422b')[0].name, /55%.*42%.*3%/);
  assert.match(selectRefrigerants('All', 'r422d')[0].name, /65\.1%.*31\.5%.*3\.4%/);
});
