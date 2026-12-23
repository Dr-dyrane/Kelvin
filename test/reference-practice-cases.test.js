import test from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_TYPE_CASES } from '../src/referencePracticeCases.js';
import { CORE_CASES } from '../src/corePracticeCases.js';
import { ALL_TYPE_PRACTICE, TYPE_STUDY_PRACTICE, exactTypePracticeIndex } from '../src/allTypePractice.js';
import { UNIVERSAL_LESSONS } from '../src/universalLessons.js';
import { CHAPTERS } from '../src/syllabus.js';
import { selectSearchHits } from '../src/studySelectors.js';

test('reference cases have exact search routes, valid review destinations, and a cue from each stem', () => {
  for (const item of [...REFERENCE_TYPE_CASES, ...CORE_CASES.filter(q => q.cue)]) {
    assert.ok(item.stem.toLowerCase().includes(item.cue.toLowerCase()), item.id);
    assert.equal(new Set(item.opts).size, 4);
    assert.ok(item.trap && item.source.url.startsWith('https://'));
    assert.ok(selectSearchHits('Exam Qs', item.stem, true).some(hit => hit.id === item.id), item.id);
    if (!item.section) continue;
    assert.notEqual(Boolean(item.chNum), Boolean(item.lesson), item.id + ' has exactly one review route');
    if (item.chNum) assert.ok(CHAPTERS.some(chapter => chapter.num === item.chNum), item.id);
    else assert.ok(UNIVERSAL_LESSONS[item.section].lessons.some(lesson => lesson.id === item.lesson), item.id);
    assert.equal(TYPE_STUDY_PRACTICE[item.section][exactTypePracticeIndex(item.section, item.id)], item);
    assert.ok(!ALL_TYPE_PRACTICE[item.section].some(q => q.id === item.id));
  }
  for (const [section, count] of [['Type I', 122], ['Type II', 175], ['Type III', 128]]) {
    const study = TYPE_STUDY_PRACTICE[section];
    assert.deepEqual(study.slice(0, 27), ALL_TYPE_PRACTICE[section]);
    assert.equal(new Set(study.map(q => q.id)).size, count);
    assert.equal(new Set(study.map(q => q.stem)).size, count);
  }
});

test('the Type II major-repair case requires both flow area and uncovered duration', () => {
  const item = REFERENCE_TYPE_CASES.find(q => q.id === 'reference-ii-major-opening-time');
  assert.equal(item.lesson,'type2-exceptions');
  assert.match(item.stem,/5 square inches of flow area uncovered for 18 minutes/);
  assert.match(item.opts[0],/both the area and time/);
  assert.match(item.trap,/4 square inches.*more than 15 minutes/);
  assert.ok(item.source.url.endsWith('section-82.152'));
});
