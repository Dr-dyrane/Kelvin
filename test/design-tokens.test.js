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
  assert.equal(dark['kelvin-home-edge'], '#100b16');
  assert.ok(luminance(dark['kelvin-home-edge']) < luminance('#201225'));
  assert.match(css, /\[data-kelvin-appearance="contrast"\] \.kelvin-atmosphere \{[^}]*background-image: none/);
});

test('display, scan-first rows and exam stems use distinct type roles', () => {
  const type = read('typography.css');
  assert.match(type, /\.kelvin-type-display \{ font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-headline \{[^}]*font-weight: var\(--kelvin-weight-medium\)/);
  assert.match(type, /\.kelvin-type-row-title \{[^}]*font-weight: var\(--kelvin-weight-medium\)/);
  assert.match(type, /\.kelvin-type-row-detail \{[^}]*font-weight: var\(--kelvin-weight-regular\)/);
  assert.match(type, /\.kelvin-type-question \{[^}]*font-weight: var\(--kelvin-weight-semibold\)/);
  for (const assessment of ['ExamSheet.jsx', 'UniversalExam.jsx']) assert.match(read(assessment), /kelvin-type-question/);
});
