import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../dist/assets/', import.meta.url);
const names = readdirSync(dir).filter(name => name.endsWith('.css'));
if (!names.length) throw new Error('Kelvin CSS export is missing');
for (const name of names) {
  const css = readFileSync(new URL(join('./', name), dir), 'utf8');
  // The first mention of any design layer fixes its cascade precedence. A
  // feature import before the global declaration can make preflight override
  // component typography and spacing, even when the build otherwise passes.
  const designLayers = ['theme', 'base', 'components', 'utilities'];
  const found = [...new Set(Array.from(css.matchAll(/@layer\s+([a-z,-\s]+)[;{]/gi), match =>
    match[1].trim().split(/\s*,\s*/)).flat().filter(layer => designLayers.includes(layer)))];
  if (found.join(',') !== designLayers.join(',')) {
    throw new Error(`Kelvin CSS layer order is invalid in ${name}: ${found.join(',') || 'missing layer order'}`);
  }
}
console.log('Verified production CSS layer order.');
