import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectStories } from '../src/studySelectors.js';
import { CHAPTERS } from '../src/syllabus.js';
import { storyIdentity, STUDY_IDENTITY } from '../src/studyIdentity.js';

test('Stories preserve the original order and provide short, lens-aware Core decks', () => {
  const learn = selectStories([], [], true);
  const exam = selectStories([], [], false);
  const ids = ['traps', 'nums', 'a2l', 'glide', 'focus', 'heat', 'tools', 'recovery', 'climate'];
  assert.deepEqual(learn.map(deck => deck.id), ids);
  assert.deepEqual(exam.map(deck => deck.id), ids);
  for (const [i, deck] of exam.entries()) {
    assert.notEqual(storyIdentity(deck.id), 'chapter');
    assert.ok(STUDY_IDENTITY[storyIdentity(deck.id)]);
    assert(deck.items.length >= 4 && deck.items.length <= 5);
    assert.deepEqual(deck.items.map(card => card[2]), learn[i].items.map(card => card[2]));
    for (const [title, note, chapter, art] of deck.items) {
      assert(title && note && CHAPTERS[chapter - 1]?.qStem);
      if (art) assert.match(art, new RegExp('^c' + chapter + '_[a-z12]+$'));
    }
  }
  for (const i of [5, 6, 7, 8]) {
    assert.equal(exam[i].items.length, 4);
    assert(exam[i].items.every(card => card[3]));
    assert.notEqual(exam[i].items[0][0], learn[i].items[0][0]);
  }
  for (const i of [7, 8]) {
    assert(exam[i].items.every(card => card[4]?.prompt && card[4]?.answer));
  }
});
