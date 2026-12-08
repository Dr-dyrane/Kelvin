import { ESCO_PT_TABLES } from './escoPt2026.js';
import { REFRIGERANTS } from './refrigerants.js';

const canonical = name => ({ 'R-1233zd': 'R-1233zd(E)', 'R-1234ze': 'R-1234ze(E)' })[name] ?? name;
const phases = ['Bubble', 'Dew'];
const rowsByGas = new Map();
for (const { columns, rows } of ESCO_PT_TABLES) {
  columns.forEach((column, i) => {
    const [name, phase] = column.split(' ');
    const key = canonical(name);
    if (!rowsByGas.has(key)) rowsByGas.set(key, { ref: key, columns: [] });
    rowsByGas.get(key).columns.push({ phase, values: rows.map(([temp, ...values]) => [temp, values[i]]) });
  });
}
export const PT_REFERENCE = Object.freeze(Object.fromEntries(rowsByGas));
export const PT_REFERENCE_GASES = Object.freeze([
  ...new Set([...REFRIGERANTS.map(({ ref }) => ref), ...rowsByGas.keys()]),
]);
export const PT_REFERENCE_COUNT = rowsByGas.size;

export function readPtReference(raw) {
  if (!raw || raw === '*') return null;
  const vacuum = raw.endsWith(' Hg');
  const n = Number(vacuum ? raw.slice(0, -3) : raw);
  return Number.isFinite(n) ? { label: vacuum ? raw.replace(' Hg', ' in Hg vacuum') : raw + ' psig',
    // In Hg is recorded as positive vacuum; the visual axis is signed gauge pressure.
    gaugeEquivalent: vacuum ? -n * 0.491154 : n } : null;
}

export function ptReferenceRows(gas) {
  const source = PT_REFERENCE[gas];
  if (!source) return [];
  const columns = [...source.columns].sort((a, b) => phases.indexOf(a.phase) - phases.indexOf(b.phase));
  return columns[0].values.map(([temp], i) => ({ temp, readings: columns.map(({ phase, values }) => ({
    phase: phase ?? 'Pressure', reading: readPtReference(values[i][1]), raw: values[i][1],
  })) }));
}
