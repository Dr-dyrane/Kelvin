import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatStudyReference, themeLabel } from '../src/studyCopy.js';

test('printed-source labels use words without altering technical notation', () => {
  assert.equal(formatStudyReference('Figs. 3–4 · p. 4'), 'Figures 3–4 · page 4');
  assert.equal(formatStudyReference('pp. 3–4: R-32 at 133.1 psig'), 'pages 3–4: R-32 at 133.1 psig');
  assert.equal(formatStudyReference('Read the P/T chart'), 'Read the P/T chart');
});

test('appearance exposes user-facing names instead of settings keys', () => {
  assert.equal(themeLabel('auto'), 'System');
  assert.equal(themeLabel('tinted'), 'High contrast');
  assert.equal(themeLabel('unknown'), 'System');
});
