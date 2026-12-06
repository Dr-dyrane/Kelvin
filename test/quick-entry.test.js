import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isQuickEntry, stripQuickEntry } from '../src/quickEntry.js';

test('only the explicit shared round link opens the round', () => {
  assert.equal(isQuickEntry('?quick=1'), true);
  assert.equal(isQuickEntry('?quick=0'), false);
  assert.equal(isQuickEntry(''), false);
});

test('consuming a shared link keeps unrelated parameters and fragments', () => {
  assert.equal(stripQuickEntry('https://escoepa.vercel.app/?quick=1&src=class#study'), '/?src=class#study');
});
