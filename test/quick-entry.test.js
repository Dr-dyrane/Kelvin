import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isReelsEntry, stripReelsEntry } from '../src/studyNavigation.js';
import { isQuickEntry, stripQuickEntry } from '../src/quickEntry.js';

test('only the explicit shared round link opens the round', () => {
  assert.equal(isQuickEntry('?quick=1'), true);
  assert.equal(isQuickEntry('?quick=0'), false);
  assert.equal(isQuickEntry(''), false);
});

test('consuming a shared link keeps unrelated parameters and fragments', () => {
  assert.equal(stripQuickEntry('https://escoepa.vercel.app/?quick=1&src=class#study'), '/?src=class#study');
});

test('a Reels share link recognizes only the explicit flag and leaves unrelated parameters alone', () => {
  assert.equal(isReelsEntry('?reels=1'), true);
  assert.equal(isReelsEntry('?reels=0'), false);
  assert.equal(isReelsEntry('?quick=1'), false);
  assert.equal(stripReelsEntry('https://escoepa.vercel.app/?reels=1&src=class#study'), '/?src=class#study');
});
