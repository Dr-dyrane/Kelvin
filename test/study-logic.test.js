import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, CORE_PATH } from '../src/syllabus.js';
import { EXAM_BANK, shuffleDet } from '../src/examBank.js';
import { REFRIGERANTS } from '../src/refrigerants.js';
import { studySection, STUDY_TABS } from '../src/studyNavigation.js';
import { illustrationFor } from '../src/illustrationCatalog.js';
import { WORKSHEET_REEL_IDS, worksheetReelEntry } from '../src/worksheetReelIds.js';
import { REEL_REINFORCEMENT } from '../src/reelLessons.js';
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

test('Lab belongs to Path without adding a fourth primary tab', () => {
  assert.deepEqual(STUDY_TABS.map(({ id }) => id), ['path', 'reel', 'chart']);
  assert.equal(studySection('lab'), 'path');
  for (const { id } of STUDY_TABS) assert.equal(studySection(id), id);
});

test('Reels retain the teaching order and put quick checks after every fourth reel', () => {
  const feed = selectReelFeed('All', []);
  assert.equal(feed[0].beat.num, 2);
  assert.equal(feed.filter((x) => x.type === 'beat').length, 70);
  assert.equal(feed.filter((x) => x.type === 'gate').length, 13);
  for (let i = 4; i < 67; i += 5) assert.equal(feed[i].type, 'gate');
  assert.equal(selectReelFeed('Saved', [feed[0].beat.id])[0].beat.id, feed[0].beat.id);
});


test('Extra Reels resolve to existing illustrations, and keep stable saves', () => {
  const all = selectReelFeed('All', []);
  const beats = all.filter(({ type }) => type === 'beat').map(({ beat }) => beat);
  assert.equal(new Set(beats.map(({ id }) => id)).size, beats.length);
  assert.deepEqual(beats.slice(30), REEL_REINFORCEMENT);
  for (const beat of REEL_REINFORCEMENT) {
    assert(illustrationFor({ id: beat.artId }));
    assert.notEqual(beat.sTitle, beat.eTitle);
    assert(beat.qOpts.length >= 2 && new Set(beat.qOpts).size === beat.qOpts.length);
    const filter = beat.num <= 8 ? 'Intro' : 'Core';
    assert(selectReelFeed(filter, []).some(entry => entry.beat?.id === beat.id));
    assert.equal(selectReelFeed('Saved', [beat.id])[0].beat.id, beat.id);
  }
  assert.equal(all.filter(entry => entry.review).length, 6);
  const heat = selectReelFeed('Heat', []);
  assert.deepEqual(heat.slice(0, 3).map(entry => entry.beat.id), ['reel-melting-plateau', 'reel-cooling-rate', 'reel-what-moves-the-air']);
  assert(heat.every(entry => entry.type === 'gate' || entry.beat.num >= 5 && entry.beat.num <= 8));
});

test('directory and Search keep their own public filters without duplicating data', () => {
  assert.equal(REFRIGERANTS.length, 28);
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

test('Worksheet filter contains all 16 ordered cards with original checks and no generic gates', () => {
  const worksheet = selectReelFeed('Worksheet', []);
  assert.equal(worksheet.length, 16);
  assert.deepEqual(worksheet.map(entry => entry.beat.id), WORKSHEET_REEL_IDS);
  assert(worksheet.every(entry => entry.type === 'beat' && entry.beat.qOpts.length === 3));
});

test('only unavailable links in the worksheet namespace fall back to the collection', () => {
  const first = WORKSHEET_REEL_IDS[0];
  assert.deepEqual(worksheetReelEntry('?reel='+first),{collection:false,id:first,unavailable:false});
  assert.deepEqual(worksheetReelEntry('?reels=worksheet'),{collection:true,id:null,unavailable:false});
  assert.deepEqual(worksheetReelEntry('?reel=reel-worksheet-retired'),{collection:true,id:null,unavailable:true});
  assert.deepEqual(worksheetReelEntry('?reel=other'),{collection:false,id:null,unavailable:false});
  assert.deepEqual(worksheetReelEntry('?utm_source=class'),{collection:false,id:null,unavailable:false});
});
