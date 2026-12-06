import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, CORE_PATH } from '../src/syllabus.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { REFRIGERANTS } from '../src/refrigerants.js';
import { dockAction, STUDY_TABS } from '../src/studyNavigation.js';
import { selectStudyProgress, selectReelFeed, selectRefrigerants, selectSearchHits } from '../src/studySelectors.js';
import { finishLesson, lessonStatus, readyForReview, reviewLesson } from '../src/lessonProgress.js';

const DAY = 86_400_000;
const NOW = 3 * DAY;

test('Chapter 1 stays available but never holds up the Core path', () => {
  assert.deepEqual(CHAPTERS.map(({ num }) => num), Array.from({ length: 16 }, (_, i) => i + 1));
  assert.deepEqual(CORE_PATH.map(({ num }) => num), Array.from({ length: 15 }, (_, i) => i + 2));
  const { missionTarget, doneCount } = selectStudyProgress({ mastery: { ch1: { ts: NOW } }, drafts: { ch1: { updatedAt: NOW } }, nowMs: NOW });
  assert.equal(missionTarget.id, 'ch2');
  assert.equal(doneCount, 0);
});

test('Continue uses the latest Core draft; review never blocks progression', () => {
  const mastery = { ch2: finishLesson(undefined, NOW - DAY, true) };
  const overview = selectStudyProgress({ mastery, drafts: {}, nowMs: NOW, reviewId: 'ch2' });
  assert.equal(overview.nextReview.id, 'ch2');
  assert.equal(overview.missionTarget.id, 'ch3');
  const { resumed, missionTarget } = selectStudyProgress({
    mastery, drafts: { ch3: { updatedAt: NOW - 100 }, ch5: { updatedAt: NOW } }, nowMs: NOW,
  });
  assert.equal(resumed.id, 'ch5');
  assert.equal(missionTarget.id, 'ch5');
});

test('Finished and practiced are not the same as remembered later', () => {
  const missed = finishLesson(undefined, NOW, true);
  assert.equal(lessonStatus(missed, NOW), 'practice');
  assert.equal(readyForReview(missed, NOW + DAY - 1), false);
  assert.equal(reviewLesson(missed, NOW + DAY - 1, true), missed);
  const success = reviewLesson(missed, NOW + DAY, true);
  assert.equal(lessonStatus(success, NOW + DAY), 'remembered');
  assert.equal(lessonStatus(reviewLesson(missed, NOW + DAY, false), NOW + DAY), 'practice');
});

test('every tab has a compact action and Lab returns to the previous tool', () => {
  const state = { resumed: false, doneCount: 0, total: CORE_PATH.length, missionLabel: 'Which machine?', reelFilter: 'All', labTab: 'pt', lastLabTool: 'vac' };
  assert.deepEqual(STUDY_TABS.map(({ id }) => dockAction(id, state)?.command), ['lesson', 'reelFilter', 'compare', 'labTool']);
  assert.equal(dockAction('path', { ...state, resumed: true }).label, 'Continue');
  assert.equal(dockAction('lab', { ...state, labTab: 'figures' }).value, 'vac');
  assert.equal(dockAction('reel', { ...state, reelFilter: 'Saved' }).value, 'All');
  assert.equal(dockAction('missing', state), null);
});

test('Reels retain the teaching order and put quick checks after every fourth reel', () => {
  const feed = selectReelFeed('All', []);
  assert.equal(feed[0].beat.num, 2);
  assert.equal(feed.filter((x) => x.type === 'beat').length, 30);
  assert.equal(feed.filter((x) => x.type === 'gate').length, 7);
  for (let i = 4; i < feed.length; i += 5) assert.equal(feed[i].type, 'gate');
  assert.equal(selectReelFeed('Saved', [feed[0].beat.id])[0].beat.id, feed[0].beat.id);
});

test('directory and Search keep their own public filters without duplicating data', () => {
  assert.equal(REFRIGERANTS.length, 26);
  assert.deepEqual(selectRefrigerants('A2L', 'R-717').map(({ ref }) => ref), ['R-717']);
  assert.deepEqual(selectSearchHits('Gases', 'r-454b', true).map(({ title }) => title), ['R-454B']);
  assert.equal(selectSearchHits('Chapters', '', true).some((r) => r.id === 'ch1'), false);
  assert.equal(selectSearchHits('Chapters', 'scantron', true).some((r) => r.id === 'ch1'), true);
});

test('Proctor uses unique questions and deterministic shuffling while preserving the right answer', () => {
  const draw = () => shuffleDet(EXAM_BANK, 'proc_1').slice(0, 25).map(({ item }) => item.id);
  assert.equal(new Set(EXAM_BANK.map(({ id }) => id)).size, EXAM_BANK.length);
  assert.equal(new Set(draw()).size, 25);
  assert.deepEqual(draw(), draw());
  for (const q of EXAM_BANK) {
    const shuffled = shuffleDet(q.opts, q.id + '_1');
    assert.deepEqual(shuffled.filter(({ ok }) => ok).map(({ item }) => item), [q.opts[0]]);
    assert.equal(shuffled.length, q.opts.length);
  }
});
