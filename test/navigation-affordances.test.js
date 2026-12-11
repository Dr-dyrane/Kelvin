import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');

test('tile selection is scoped, leaving app-wide glass navigation capsule-shaped', () => {
  assert.match(read('tokens.css'), /--kelvin-radius-selection-tile:\s*\.5rem/);
  assert.match(read('studyHub.css'), /\.kelvin-appearance-previews \{[^}]*--kelvin-selection-radius: var\(--kelvin-radius-selection-tile\)/);
  assert.match(read('motion.css'), /border-radius: var\(--kelvin-selection-radius, 9999px\)/);
});

test('navigation, disclosure, pickers, and completion use distinct semantic glyphs', () => {
  assert.match(read('SheetNavigation.jsx'), /previous: ChevronLeft, next: ChevronRight, disclosure: ChevronRight/);
  assert.match(read('SheetNavigation.jsx'), /picker: ChevronDown[^}]*done: Check, close: X/);
  for (const file of ['StudyControls.jsx','PtReferenceBrowser.jsx','StudyHub.jsx']) assert.match(read(file), /direction="picker"/);
  for (const file of ['StudyIdentity.jsx','PathTrail.jsx','UnitFieldGuide.jsx']) assert.match(read(file), /direction="disclosure"/);
  const rules = read('RulesStage.jsx');
  assert.doesNotMatch(rules, />[‹›]</);
  assert.match(rules, /direction="previous"[\s\S]*?disabled=\{selected === 0\}/);
  assert.match(rules, /direction="next"[\s\S]*?disabled=\{selected === EQUIPMENT.length - 1\}/);
  assert.doesNotMatch(read('CoreTransfer.jsx'), /<ArrowRight/);
});
