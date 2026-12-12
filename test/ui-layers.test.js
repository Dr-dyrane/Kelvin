import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const src = new URL('../src/', import.meta.url);
const read = name => readFileSync(new URL(name, src), 'utf8');

test('global layer order leaves dialogs above lessons and app chrome', () => {
  const css = read('layers.css');
  const z = role => Number(css.match(new RegExp('--kelvin-z-' + role + ':\\s*(\\d+)'))?.[1]);
  assert(z('chrome') < z('lesson') && z('lesson') < z('overlay'));
  assert.match(read('ChoiceSheet.jsx'), /\.showModal\(\)/);
});

test('surface layering uses named roles instead of arbitrary global z-index values', () => {
  for (const file of readdirSync(src).filter(f => f.endsWith('.jsx') || f.endsWith('.css'))) {
    const source = read(file);
    assert.doesNotMatch(source, /\bz-(?:\d+|\[)|\bzIndex\s*:\s*\d|\bz-index\s*:\s*\d/, file);
  }
});

test('surface tint remains conditional on contrast and reduce transparency', () => {
  const layers = read('layers.css');
  assert.match(layers, /--kelvin-lucent-sheet: rgb\(18 18 21 \/ 76%\)/);
  assert.match(layers, /prefers-reduced-transparency: reduce/);
  assert.match(layers, /--kelvin-lucent-sheet: var\(--kelvin-sheet-card\)/);
});
