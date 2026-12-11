import { PhasePane, StudyPageHeader, StudyTool, StudyTools } from './learningUI.jsx';
import { StudyPicker, StudyDisclosure } from './StudyControls.jsx';
import { Search, X } from 'lucide-react';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { refrigerantIdentity, REFRIGERANT_FILTER_IDENTITIES, SAFETY_CLASSES } from './studyIdentity.js';

const FILTERS = [
  ['All', 'All'], ['A2L', '2L'], ['A3', 'A3'], ['HFO', 'HFO'], ['HFC', 'HFC'],
  ['CFC/HCFC', 'CFC/HCFC'], ['Natural', 'Natural'],
];

export default function RefrigerantChart({ T, lens, rows, query, setQuery, filter, setFilter, onCompare, onDetail, onOpenPressureChart, boilingReference }) {
  const exam = lens === 'exam';
  const id = 'chart-directory-title';
  return (
    <section aria-labelledby={id} className="kelvin-chart-directory min-w-0 space-y-2">
      <StudyPageHeader id={id} title="Refrigerants" T={T} identity="refrigerantCollection">
        <StudyDisclosure T={T} label="How to read the chart" shortcut="guide" shortcutLabel="Read the chart" roomy>
          <div className={`space-y-2 pb-3 text-xs leading-relaxed ${T.sub}`}>
            <p><strong>Safety:</strong> A means lower toxicity; B means higher toxicity. The number describes flammability under the classification tests.</p>
            <ul className="flex flex-wrap gap-1.5">
              {Object.entries(SAFETY_CLASSES).sort(([a], [b]) => ['1','2L','2','3'].indexOf(a) - ['1','2L','2','3'].indexOf(b)).map(([code, info]) => (
                <li key={code} className="flex items-center gap-2"><IdentityOrb identity={info.identity} T={T} compact /><span><strong>{code}</strong> · {exam ? info.exam : info.learn}</span></li>
              ))}
            </ul>
            <p><strong>Pressure:</strong> Safety & pressure shows the pressure group at 104°F, not an individual gauge reading.</p>
            <p><strong>{exam ? 'GWP and ODP' : 'Environmental impact'}:</strong> {exam ? 'GWP compares 100-year warming with CO₂. ODP compares ozone depletion with CFC-11.' : 'The warming number compares equal amounts of gas and CO₂ over 100 years.'}</p>
          </div>
        </StudyDisclosure>
      </StudyPageHeader>
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-3 focus-within:outline-2 focus-within:outline-offset-2 kelvin-glass-clear kelvin-canvas-control">
          <Search size={16} aria-hidden="true" className="shrink-0" />
          <input type="text" inputMode="search" value={query} onChange={(e) => setQuery(e.target.value)}
            aria-label="Find a cooling gas" placeholder={exam ? 'Search by refrigerant, family or class' : 'Search by gas or use'}
            className="kelvin-type-field min-h-11 min-w-0 flex-1 bg-transparent focus:outline-none" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full focus-visible:outline-2"><X size={16} aria-hidden="true" /></button>}
        </div>
        <StudyPicker T={T} label="Filter gases" iconOnly identities={REFRIGERANT_FILTER_IDENTITIES} value={filter} onChange={setFilter}
          options={FILTERS.map(([value, label]) => [value, value === 'A2L' ? '2L: A2L and B2L' : label])} />
      </div>
      <StudyTools label="Chart tools">
        <StudyTool identity="compare" aria-label="Compare Gases" aria-haspopup="dialog" onClick={onCompare}>Compare</StudyTool>
        <StudyTool identity="ptTable" aria-label="Read the P/T chart" aria-haspopup="dialog" onClick={onOpenPressureChart}>P/T chart</StudyTool>
        {boilingReference}
      </StudyTools>
      <p className={`kelvin-type-caption px-1 ${T.muted}`} role="status">{rows.length} {rows.length === 1 ? 'refrigerant' : 'refrigerants'}{filter !== 'All' && ' · ' + (filter === 'A2L' ? '2L' : filter)}</p>
      <PhasePane phase={filter} fadeOnly>
        {rows.length > 0 ? (
          <ul className={`kelvin-identity-group kelvin-feature-card ${T.canvasCard}`} aria-label="Refrigerant results">
            {rows.map((r) => <li key={r.ref} className="min-w-0">
              <IdentityRow T={T} rowId={`chart-gas-${r.ref}`} identity={refrigerantIdentity(r.family)} title={r.ref} detail={exam ? r.family : r.use}
                value={r.ashrae} previewDetail colorful label={`Details for ${r.ref}, safety class ${r.ashrae}`}
                onClick={() => onDetail(r)} />
            </li>)}
          </ul>
        ) : (
          <div className={`space-y-2 rounded-2xl p-4 ${T.card}`}>
            <p className="kelvin-type-callout ">No matching refrigerants.</p>
            <button type="button" onClick={() => { setQuery(''); setFilter('All'); }}
              className={`kelvin-weight-semibold min-h-11 rounded-full px-3 text-xs focus-visible:outline-2 ${T.chip}`}>Reset search and filter</button>
          </div>
        )}
      </PhasePane>
    </section>
  );
}
