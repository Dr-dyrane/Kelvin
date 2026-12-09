import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');

test('deeper views use shared back navigation instead of inline text buttons', () => {
  for (const file of ['GasSummary.jsx', 'UnitFieldGuide.jsx', 'UnitTwoWalkthrough.jsx',
    'StudyHub.jsx', 'UniversalStudy.jsx', 'ExamSheet.jsx', 'UniversalExam.jsx', 'UniversalRewards.jsx']) {
    assert.match(read(file), /onBack=/, file);
    assert.doesNotMatch(read(file), /<ArrowLeft\b|>\s*(?:Overview|Back to [^<]+|Go back)\s*<\/button>/, file);
  }
  assert.match(read('ChoiceSheet.jsx'), /<SheetHeader\b/);
  assert.match(read('SheetNavigation.jsx'), /aria-label=\{label\}/);
  assert.match(read('choiceSheet.css'), /grid-template-columns:\s*44px minmax\(0, 1fr\) 44px/);
});
