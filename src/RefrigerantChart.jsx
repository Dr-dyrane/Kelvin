import { useId } from 'react';
import { ArrowLeftRight, ChevronRight, Search, X } from 'lucide-react';

const FILTERS = [
  ['All', 'All'], ['A2L', '2L'], ['A3', 'A3'], ['HFO', 'HFO'], ['HFC', 'HFC'],
  ['CFC/HCFC', 'CFC/HCFC'], ['Natural', 'Natural'],
];

const CLASSES = {
  1: { tone: 'blue', learn: 'No flame spread in test', exam: 'No flame propagation' },
  '2L': { tone: 'amber', learn: 'Flame spreads more slowly', exam: 'Lower burning velocity' },
  2: { tone: 'amber', learn: 'Can spread flame', exam: 'Flammable, class 2' },
  3: { tone: 'red', learn: 'Higher flammability', exam: 'Higher flammability' },
};

const PRESSURE = { Low: 1, Medium: 2, High: 3, 'Very High': 4 };

function Safety({ code, exam, T }) {
  const info = CLASSES[code.slice(1)];
  const toxicity = code.startsWith('A') ? 'Lower toxicity' : code.startsWith('B') ? 'Higher toxicity' : null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
      <span className={`kelvin-weight-medium shrink-0 rounded-full px-2 py-0.5 text-[11px] ${info ? T.C[info.tone].soft : T.chip}`}>{code}</span>
      {toxicity && <span className={`kelvin-weight-medium text-xs leading-snug ${T.sub}`}>{toxicity}</span>}
      {info && <span className={`kelvin-weight-medium text-xs leading-snug ${T.sub}`}><span aria-hidden="true">· </span>{exam ? info.exam : info.learn}</span>}
    </div>
  );
}

function Pressure({ level, T }) {
  const band = PRESSURE[level];
  return (
    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
      {band && <span aria-hidden="true" className="grid w-8 shrink-0 grid-cols-4 gap-0.5">
        {[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 rounded-full ${i <= band ? T.C.blue.solid : T.chip}`} />)}
      </span>}
      <span className="kelvin-weight-medium ">{level}</span>
    </div>
  );
}

function GasRow({ r, exam, T, onDetail }) {
  const summaryId = useId();
  return (
    <li className="min-w-0">
      <button type="button" onClick={() => onDetail(r)} aria-label={`Details for ${r.ref}`} aria-describedby={summaryId}
        className={`group w-full min-w-0 rounded-[22px] p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${T.card}`}>
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="kelvin-type-headline ">{r.ref}</span>
              <span className={`kelvin-weight-medium text-xs ${T.muted}`}>{r.family}</span>
            </div>
            <p className={`kelvin-type-caption mt-0.5 break-words ${T.sub}`}>{exam ? r.name : r.use}</p>
          </div>
          <ChevronRight className={`mt-0.5 h-4 w-4 shrink-0 ${T.muted}`} aria-hidden="true" />
        </div>
        <div id={summaryId}>
        <div className="my-2"><Safety code={r.ashrae} exam={exam} T={T} /></div>
        <div className={`grid min-w-0 gap-1.5 rounded-xl px-2.5 py-2 text-xs tabular-nums ${T.well} ${exam ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <div className="min-w-0"><span className={`block text-[11px] leading-tight ${T.muted}`}>{exam ? 'GWP' : 'Warming vs. CO₂'}</span><span className="kelvin-weight-medium break-words ">{r.gwp}</span></div>
          {exam && <div className="min-w-0"><span className={`block text-[11px] leading-tight ${T.muted}`}>ODP</span><span className="kelvin-weight-medium break-words ">{r.odp}</span></div>}
          <div className="min-w-0"><span className={`block text-[11px] leading-tight ${T.muted}`}>{exam ? 'Pressure · 104°F' : 'Pressure group'}</span><Pressure level={r.pressure} T={T} /></div>
        </div>
        </div>
      </button>
    </li>
  );
}

export default function RefrigerantChart({ T, lens, rows, query, setQuery, filter, setFilter, onCompare, onDetail, onOpenPressureChart }) {
  const exam = lens === 'exam';
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="kelvin-type-title ">Refrigerants</h2>
        <button type="button" onClick={onCompare}
          className={`kelvin-weight-semibold inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 ${T.C.blue.solid}`}>
          <ArrowLeftRight size={15} aria-hidden="true" /> Compare Gases
        </button>
      </div>
      <div className={`flex min-h-11 min-w-0 items-center gap-2 rounded-full px-3 focus-within:outline-2 focus-within:outline-offset-2 ${T.well}`}>
        <Search size={16} aria-hidden="true" className="shrink-0" />
        <input type="text" inputMode="search" value={query} onChange={(e) => setQuery(e.target.value)}
          aria-label="Find a cooling gas" placeholder={exam ? 'Search by refrigerant, family or class' : 'Search by gas or use'}
          className="h-11 min-w-0 flex-1 bg-transparent text-base focus:outline-none" />
        {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full focus-visible:outline-2"><X size={16} aria-hidden="true" /></button>}
      </div>
      <div aria-label="Refrigerant filters" role="group" className="flex min-w-0 flex-wrap gap-1.5">
        {FILTERS.map(([value, label]) => (
          <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value}
            aria-label={value === 'A2L' ? '2L: A2L and B2L' : label}
            className={`kelvin-weight-semibold min-h-11 rounded-full px-3 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 ${filter === value ? T.chipOn : T.chip}`}>{label}</button>
        ))}
      </div>
      <details className={`rounded-2xl px-3 ${T.well}`}>
        <summary className="kelvin-type-label min-h-11 cursor-pointer rounded-xl py-3 focus-visible:outline-2 focus-visible:outline-offset-2">How to read the chart</summary>
        <div className={`space-y-2 pb-3 text-xs leading-relaxed ${T.sub}`}>
          <p><strong>Safety:</strong> A means lower toxicity; B means higher toxicity. The number describes flammability under the classification tests.</p>
          <ul className="flex flex-wrap gap-1.5">
            {Object.entries(CLASSES).sort(([a], [b]) => ['1','2L','2','3'].indexOf(a) - ['1','2L','2','3'].indexOf(b)).map(([code, info]) => (
              <li key={code} className={`rounded-lg px-2 py-1 ${T.C[info.tone].soft}`}><strong>{code}</strong> · {exam ? info.exam : info.learn}</li>
            ))}
          </ul>
          <p><strong>Pressure:</strong> The four marks show low through very high pressure groups at 104°F, not individual gauge readings.</p>
          <p><strong>{exam ? 'GWP and ODP' : 'Environmental impact'}:</strong> {exam ? 'GWP compares 100-year warming with CO₂. ODP compares ozone depletion with CFC-11.' : 'The warming number compares equal amounts of gas and CO₂ over 100 years.'}</p>
        </div>
      </details>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
        <p className={`kelvin-type-caption ${T.muted}`} role="status">{rows.length} {rows.length === 1 ? 'refrigerant' : 'refrigerants'}</p>
        <button type="button" onClick={onOpenPressureChart} className={`kelvin-weight-semibold inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-xs ${T.C.blue.soft}`}>
          Read the P/T chart <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      {rows.length > 0 ? (
        <ul className="min-w-0 space-y-2" aria-label="Refrigerant results">
          {rows.map((r) => <GasRow key={r.ref} r={r} exam={exam} T={T} onDetail={onDetail} />)}
        </ul>
      ) : (
        <div className={`space-y-2 rounded-2xl p-4 ${T.card}`}>
          <p className="kelvin-type-callout ">No matching refrigerants.</p>
          <button type="button" onClick={() => { setQuery(''); setFilter('All'); }}
            className={`kelvin-weight-semibold min-h-11 rounded-full px-3 text-xs focus-visible:outline-2 ${T.chip}`}>Reset search and filter</button>
        </div>
      )}
    </section>
  );
}
