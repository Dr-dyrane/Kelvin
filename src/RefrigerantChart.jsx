import { useId, useLayoutEffect, useRef, useState } from 'react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane, StudyPageHeader, StudyTool } from './learningUI.jsx';
import { StudyPicker } from './StudyControls.jsx';
import { Search, X } from 'lucide-react';
import { IdentityOrb, IdentityRow } from './StudyIdentity.jsx';
import { refrigerantIdentity, REFRIGERANT_FILTER_IDENTITIES, SAFETY_CLASSES } from './studyIdentity.js';

const FILTERS = [
  ['All', 'All'], ['A2L', '2L'], ['A3', 'A3'], ['HFO', 'HFO'], ['HFC', 'HFC'],
  ['CFC/HCFC', 'CFC/HCFC'], ['Natural', 'Natural'],
];

export default function RefrigerantChart({ T, lens, rows, query, setQuery, filter, setFilter, onCompare, onDetail, onOpenPressureChart, boilingReference }) {
  const lookup = useRef(null);
  const exam = lens === 'exam';
  const id = 'chart-directory-title';
  return (
    <section aria-labelledby={id} className="kelvin-chart-directory min-w-0">
      <StudyPageHeader id={id} title="Chart" T={T}>
        <StudyTool identity="ptTable" emphasized aria-label="Read the P/T chart" aria-haspopup="dialog" onClick={onOpenPressureChart}>P/T chart</StudyTool>
      </StudyPageHeader>
      <div className="kelvin-chart-lookup flex min-w-0 items-center gap-2">
        <div className="kelvin-chart-field flex min-h-[44px] min-w-0 flex-1 items-center gap-2 rounded-full px-3 focus-within:outline-2 focus-within:outline-offset-2 kelvin-glass-clear kelvin-canvas-control">
          <Search size={16} aria-hidden="true" className="shrink-0" />
          <input ref={lookup} type="text" inputMode="search" value={query} onChange={(e) => setQuery(e.target.value)}
            aria-label="Find a cooling gas" placeholder={exam ? 'Gas, family, or class' : 'Gas name or use'}
            className="kelvin-type-field min-h-[44px] min-w-0 flex-1 bg-transparent focus:outline-none" />
          {query && <button type="button" onClick={() => { setQuery(''); lookup.current?.focus({ preventScroll: true }); }} aria-label="Clear search"
            className="grid size-[44px] shrink-0 place-items-center rounded-full focus-visible:outline-2"><X size={16} aria-hidden="true" /></button>}
        </div>
        <StudyPicker T={T} label="Filter gases" iconOnly identities={REFRIGERANT_FILTER_IDENTITIES} value={filter} onChange={setFilter}
          options={FILTERS.map(([value, label]) => [value, value === 'A2L' ? '2L: A2L and B2L' : label])} />
      </div>
      <div className="kelvin-chart-results-bar">
        <p className={`kelvin-type-caption tabular-nums ${T.muted}`} role="status">{rows.length} {rows.length === 1 ? 'refrigerant' : 'refrigerants'}{filter !== 'All' && ' · ' + (filter === 'A2L' ? '2L' : filter)}</p>
        <nav className="kelvin-chart-secondary" aria-label="More chart tools">
          <StudyTool identity="compare" aria-label="Compare Gases" aria-haspopup="dialog" onClick={onCompare}>Compare</StudyTool>
          <ChartGuide T={T} exam={exam} boilingReference={boilingReference} />
        </nav>
      </div>
      <PhasePane phase={filter} fadeOnly>
        {rows.length > 0 ? (
          <ul className="kelvin-identity-group" aria-label="Refrigerant results">
            {rows.map((r) => <li key={r.ref} className="min-w-0">
              <IdentityRow T={T} rowId={`chart-gas-${r.ref}`} identity={refrigerantIdentity(r.family)} title={r.ref} detail={exam ? r.family : r.use}
                value={r.ashrae} previewDetail colorful label={`Details for ${r.ref}, safety class ${r.ashrae}`}
                onClick={(event) => onDetail(r, event.currentTarget)} />
            </li>)}
          </ul>
        ) : (
          <div className="kelvin-copy-group px-1 py-3">
            <h2 className="kelvin-type-headline">No matching refrigerants.</h2>
            <button type="button" onClick={() => { setQuery(''); setFilter('All'); lookup.current?.focus({ preventScroll: true }); }}
              className={`kelvin-choice-press kelvin-type-label w-fit min-h-11 rounded-full px-3 focus-visible:outline-2 ${T.chip}`}>Reset search and filter</button>
          </div>
        )}
      </PhasePane>
    </section>
  );
}


function ChartGuide({ T, exam, boilingReference }) {
  const [phase, setPhase] = useState(null);
  const heading = useRef(null);
  const opener = useRef(null);
  const boilingRowId = useId();
  const guidePosition = useRef(null);
  useLayoutEffect(() => {
    if (phase === 'guide' && guidePosition.current != null) {
      const row = document.getElementById(boilingRowId);
      const pane = row?.closest('[data-kelvin-sheet-scroll]');
      if (pane) pane.scrollTop = guidePosition.current;
      guidePosition.current = null;
      if (row) { row.focus({ preventScroll: true }); return; }
    }
    if (phase) heading.current?.focus({ preventScroll: true });
  }, [phase, boilingRowId]);
  return <>
    <StudyTool identity="guide" aria-label="Chart guide" aria-haspopup="dialog" aria-expanded={Boolean(phase)}
      onClick={event => { opener.current = event.currentTarget; setPhase('guide'); }}>Guide</StudyTool>
    <ChoiceSheet glide fadeEdges material="clear" T={T} open={Boolean(phase)} onClose={() => { guidePosition.current = null; setPhase(null); }} roomy
      label={phase === 'boiling' ? 'Normal boiling points' : 'How to read the chart'} titleRef={heading}
      contentKey={phase} returnFocusRef={opener} onBack={phase === 'boiling' ? () => setPhase('guide') : undefined}
      backLabel="Back to chart guide" onEscape={phase === 'boiling' ? () => setPhase('guide') : undefined}>
      <PhasePane phase={phase}>
        {phase === 'boiling' ? boilingReference : <>
          <div className={`kelvin-copy-group pb-3 ${T.sub}`}>
            <section className="kelvin-copy-heading">
              <h3 className="kelvin-type-headline">Safety classes</h3>
              <p className="kelvin-type-callout">A means lower toxicity; B means higher toxicity. The number describes flammability under the classification tests.</p>
              <ul className="flex flex-wrap gap-1.5 kelvin-type-caption">
                {Object.entries(SAFETY_CLASSES).sort(([a], [b]) => ['1','2L','2','3'].indexOf(a) - ['1','2L','2','3'].indexOf(b)).map(([code, info]) => (
                  <li key={code} className="flex items-center gap-2"><IdentityOrb identity={info.identity} T={T} compact /><span><strong>{code}</strong> · {exam ? info.exam : info.learn}</span></li>
                ))}
              </ul>
            </section>
            <section className="kelvin-copy-heading">
              <h3 className="kelvin-type-headline">Pressure groups</h3>
              <p className="kelvin-type-callout">Safety &amp; pressure shows the pressure group at 104°F, not an individual gauge reading.</p>
            </section>
            <section className="kelvin-copy-heading">
              <h3 className="kelvin-type-headline">{exam ? 'GWP and ODP' : 'Environmental impact'}</h3>
              <p className="kelvin-type-callout">{exam ? 'GWP compares 100-year warming with CO₂. ODP compares ozone depletion with CFC-11.' : 'The warming number compares equal amounts of gas and CO₂ over 100 years.'}</p>
              <p className="kelvin-type-caption">Use the directory for reference, not rote memorization. Compare 100-year GWP values from the same assessment or required table. For example, the ESCO study table uses 466 for R-454B; EPA’s Technology Transitions table lists 465. For regulatory work, use the value prescribed by the applicable rule.</p>
            </section>
          </div>
          <div className="kelvin-identity-group kelvin-sheet-directory">
            <IdentityRow T={T} identity="pt" title="Normal boiling points" rowId={boilingRowId} onClick={event => {
              guidePosition.current = event.currentTarget.closest('[data-kelvin-sheet-scroll]')?.scrollTop ?? 0;
              setPhase('boiling');
            }} />
          </div>
        </>}
      </PhasePane>
    </ChoiceSheet>
  </>;
}
