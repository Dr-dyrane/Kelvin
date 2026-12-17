import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHAPTERS, STORY_DECKS } from '../src/syllabus.js';
import { EXAM_BANK } from '../src/examBank.js';

test('Core teaching and Stories keep conditional rules distinct from scored wording', () => {
  const chapter = (id) => CHAPTERS.find(({num}) => num === id);
  assert.match(chapter(8).pairs[1][1], /only if it qualifies/i);
  assert.match(chapter(12).source, /specified oil/i);
  assert.match(chapter(13).beats[1].eHook, /specific refrigerant, end use/i);
  assert.match(chapter(14).beats[1].eHook, /740.*equipment testing.*700/i);
  assert.match(chapter(15).beats[0].eHook, /does not prove/i);
  assert.match(chapter(15).pairs[1][1], /possible leak/i);
  const stories = JSON.stringify(STORY_DECKS);
  assert.doesNotMatch(stories, /40k\/day|never mixes|100k Ozone/i);
  assert.match(stories, /Neither trend is proof/i);
  assert.equal(EXAM_BANK.find(({id}) => id === 'q_ch13').stem, chapter(13).qStem);
});
