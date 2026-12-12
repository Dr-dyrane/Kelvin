import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const read = name => readFileSync(new URL('../src/' + name, import.meta.url), 'utf8');
const source = read('tokens.css');
const props = text => Object.fromEntries(Array.from(text.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g), ([, key, val]) => [key, val.trim()]));
const light = props(source.match(/^:root \{([^}]*)\}/m)[1]);
const dark = { ...light, ...props(source.match(/^:root\[data-kelvin-appearance="dark"\][^{]*\{([^}]*)\}/m)[1]) };
const contrast = { ...dark, ...props(source.match(/^:root\[data-kelvin-appearance="contrast"\] \{([^}]*)\}/m)[1]) };

function resolve(palette, token) {
  const val = palette['kelvin-' + token];
  const next = /^var\(--kelvin-([\w-]+)\)$/.exec(val);
  return next ? resolve(palette, next[1]) : val;
}
function luminance(val) {
  assert.match(val, /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);
  const raw = val.length === 4 ? [...val.slice(1)].map(c => c + c).join('') : val.slice(1);
  const [r,g,b] = raw.match(/../g).map(c => parseInt(c, 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126*r + .7152*g + .0722*b;
}
function ratio(fg, bg) {
  const l = [luminance(fg), luminance(bg)].sort((a,b) => b-a);
  return (l[0] + .05) / (l[1] + .05);
}
for (const [theme, palette] of Object.entries({ light, dark, contrast })) {
  test(theme + ': opaque reading and status roles meet normal-text AA contrast', () => {
    const pairs = [['ink','card'], ['ink','sheet-card'], ['inset-ink','inset'], ['muted','inset'], ['chip-ink','chip'], ['active-ink','active-fill']];
    for (const tone of ['blue', 'emerald', 'amber', 'red', 'violet']) {
      pairs.push([tone === 'amber' ? 'amber-solid-ink' : 'solid-ink', tone + '-solid'], [tone + '-soft-ink', tone + '-soft']);
    }
    for (const [fg,bg] of pairs) assert.ok(ratio(resolve(palette,fg),resolve(palette,bg)) >= 4.5, fg + ' on ' + bg);
  });
}
test('reading text stays regular and searchable fields retain a 16px minimum', () => {
  const type = read('typography.css');
  assert.match(type, /--kelvin-weight-regular:\s*400/);
  assert.match(type, /\.kelvin-type-body\s*\{[^}]*font-weight:\s*var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-field\s*\{[^}]*font-size:\s*max\(16px,/);
});

test('app canvas tokens are independent of the launch screen', () => {
  const css = read('atmosphere.css');
  const light = props(css.match(/^:root \{([^}]*)\}/m)[1]);
  const dark = props(css.match(/^:root\[data-kelvin-appearance="dark"\] \{([^}]*)\}/m)[1]);
  for (const name of ['base', 'edge', 'plum', 'wine']) {
    const key = 'kelvin-ambient-' + name;
    assert.ok(light[key], 'missing light ' + key);
    assert.ok(dark[key], 'missing dark ' + key);
    assert.notEqual(light[key], dark[key]);
  }
  assert.equal(dark['kelvin-home-edge'], '#0b090d');
  assert.ok(luminance(dark['kelvin-ambient-base']) < luminance('#08070c'));
  assert.ok(luminance(dark['kelvin-home-edge']) < luminance('#201225'));
  assert.match(css, /\[data-kelvin-appearance="contrast"\] \.kelvin-atmosphere \{[^}]*background-image: none/);
});

test('display, scan-first rows and exam stems use distinct type roles', () => {
  const type = read('typography.css');
  assert.match(type, /\.kelvin-type-display \{ font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-headline \{[^}]*font-weight: var\(--kelvin-weight-medium\)/);
  assert.match(type, /\.kelvin-type-row-title \{[^}]*font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-row-detail \{[^}]*font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-question \{[^}]*font-weight: var\(--kelvin-weight-semibold\)/);
  for (const assessment of ['ExamSheet.jsx', 'UniversalExam.jsx']) assert.match(read(assessment), /kelvin-type-question/);
});


test('blue orb colors stay aligned with the icon registered in the manifest', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  const iconPath = manifest.icons.find(icon => icon.type === 'image/svg+xml').src;
  const svg = readFileSync(new URL('../public' + iconPath, import.meta.url), 'utf8');
  const stops = [...svg.matchAll(/stop-color="(#[0-9a-f]{6})"/gi)].map(match => match[1].toLowerCase());
  assert.deepEqual(['icon-blue-start', 'icon-blue-end'].map(role => resolve(light, role)), stops);
  const ink = resolve(light, 'solid-ink');
  // Allow the full amount of the white catchlight at the brightest blue.
  const highlight = stops[0].slice(1).match(/../g).map(part => Math.round(0.9 * parseInt(part,16) + 0.1 * 255).toString(16).padStart(2,'0')).join('');
  assert.ok(ratio(ink, '#' + highlight) >= 3, 'white glyph stays clear on the highlight');
  assert.ok(ratio(ink, stops[1]) >= 4.5, 'flattened contrast orb');
});


test('the shared primary and quiet icon roles retain contrast in all themes', () => {
  for (const palette of [light, dark, contrast]) {
    for (const bg of ['action-fill','action-end']) {
      assert.ok(ratio(resolve(palette,'action-ink'),resolve(palette,bg)) >= 4.5, bg);
    }
    assert.ok(ratio(resolve(palette,'quiet-orb-ink'),resolve(palette,'quiet-orb-fill')) >= 4.5);
  }
  assert.match(read('typography.css'), /\.kelvin-type-screen \{[^}]*font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(read('typography.css'), /\.kelvin-type-hero \{[^}]*font-weight: var\(--kelvin-weight-semibold\)/);
  assert.match(read('SheetNavigation.jsx'), /kelvin-type-sheet-title/);
  assert.match(read('learningUI.jsx'), /kelvin-type-screen/);
});

test('reading rhythm ties headings to copy and separates independent teaching blocks', () => {
  const rem = key => Number.parseFloat(light['kelvin-gap-' + key]);
  assert.ok(rem('context') < rem('copy') && rem('copy') < rem('block') && rem('block') < rem('section'));
  const css = read('studyChrome.css');
  assert.match(css, /\.kelvin-copy-group \{ gap: var\(--kelvin-gap-copy\)/);
  assert.match(css, /\.kelvin-study-flow \{ gap: var\(--kelvin-gap-block\)/);
  for (const file of ['LessonReading.jsx', 'RefrigerationBasics.jsx', 'RecallTeaching.jsx', 'StoryPlayer.jsx', 'FirstLesson.jsx', 'UnitTwoWalkthrough.jsx']) {
    assert.match(read(file), /kelvin-copy-group|StudyBlockHeading/);
    assert.match(read(file), /kelvin-study-flow/);
  }
});

test('Appearance panels use the app’s actual glass material and safe fallback', () => {
  assert.match(read('StudyHub.jsx'), /<StudySection T=\{T\} className="kelvin-appearance-card"/);
  assert.match(read('learningUI.jsx'), /kelvin-feature-card .*?T\.canvasCard/);
  assert.match(read('studyChrome.css'), /kelvin-feature-card \{[\s\S]*?border-radius: var\(--kelvin-radius-feature-card\)/);
  assert.match(read('atmosphere.css'), /\.kelvin-feature-card\.kelvin-canvas-card,[\s\S]*?background-color: var\(--kelvin-canvas-card-tint\)/);
});
