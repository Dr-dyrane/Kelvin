import { useMemo, useRef, useState } from 'react';
import { Table2 } from 'lucide-react';
import { NavigationGlyph } from './SheetNavigation.jsx';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane, SegmentedSwitch } from './learningUI.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { REFRIGERANTS } from './refrigerants.js';
import { refrigerantIdentity } from './studyIdentity.js';
import { useIso } from './appHooks.js';
import PtPlot from './PtPlot.jsx';
import { ptLine, ptScales } from './ptPlotGeometry.js';
import { ptStroke } from './ptVisuals.js';
import { ESCO_PT_URL } from './escoPt2026.js';
import { PT_REFERENCE, PT_REFERENCE_COUNT, PT_REFERENCE_GASES, ptReferenceRows } from './ptReferenceSeries.js';

const gasIdentities = Object.fromEntries(REFRIGERANTS.map(({ ref, family }) => [ref, refrigerantIdentity(family)]));

function ReferenceCurve({ T, gas, rows, index, onIndex }) {
  const { first, last, low, high, curves, tempTicks } = useMemo(() => {
    const points = rows.flatMap(({ readings }) => readings.map(({ reading }) => reading?.gaugeEquivalent).filter(value => value != null));
    const first = rows[0].temp, last = rows.at(-1).temp;
    const low = Math.floor(Math.min(...points)), high = Math.ceil(Math.max(...points));
    const { x, y } = ptScales(first, last, low, high);
    const curves = rows[0].readings.map(({ phase }, c) => ({
      name: phase, path: ptLine(rows.map(({ temp, readings }) => [temp, readings[c].reading?.gaugeEquivalent]), x, y),
      color: ptStroke(phase === 'Pressure' ? gas : phase), dashed: phase === 'Dew',
    }));
    const tempTicks = Array.from({ length: 5 }, (_, i) => rows[Math.round(i * (rows.length - 1) / 4)].temp);
    return { first, last, low, high, curves, tempTicks };
  }, [gas, rows]);
  const active = rows[index];
  const series = curves.map((curve, i) => ({ ...curve, pressure: active.readings[i].reading?.gaugeEquivalent }));
  const nearestRow = temp => rows.reduce((best, row, i) => Math.abs(row.temp - temp) < Math.abs(rows[best].temp - temp) ? i : best, 0);
  return <div className="min-w-0 space-y-2">
    <figure className={`rounded-2xl px-2 py-1 ${T.well}`}>
      <PtPlot label={gas + ' saturation curve from the ESCO 2026 chart, Fahrenheit and gauge pressure'}
        first={first} last={last} low={low} high={high} temp={active.temp} tempTicks={tempTicks}
        series={series} axis={low < 0 ? 'psig equivalent' : 'psig'} area={false}
        onScrub={temp => onIndex(nearestRow(temp))} />
    </figure>
    <label className="kelvin-type-caption block">Temperature · {active.temp}°F
      <input type="range" min={0} max={rows.length - 1} value={index} onChange={event => onIndex(Number(event.target.value))}
        aria-valuetext={active.temp + ' degrees Fahrenheit'} className="block min-h-[44px] w-full accent-[var(--kelvin-blue-data)] rounded-full focus-visible:outline-2 focus-visible:outline-offset-2" />
    </label>
    <dl className={`kelvin-identity-group ${T.well}`}>
      {active.readings.map(({ phase, reading }) => <div key={phase} className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label kelvin-type-label">{phase}{phase === 'Bubble' ? ' · Solid' : phase === 'Dew' ? ' · Dashed' : ''}</dt>
        <dd className="kelvin-identity-value tabular-nums kelvin-type-caption">{reading?.label ?? 'Not listed'}</dd>
      </div>)}
    </dl>
    <p className={`kelvin-type-caption ${T.sub}`}>Published rows only. {low < 0 ? 'Below zero is vacuum. Readings keep the units shown in the table.' : 'Drag the graph or use the slider to select a row.'}</p>
  </div>;
}

function ReferenceTable({ T, rows, gas, index, onIndex }) {
  const region = useRef(null);
  useIso(() => {
    const container = region.current;
    if (!container) return undefined;
    function alignSelected() {
      const selected = container.querySelector('button[aria-pressed="true"]')?.closest('tr');
      const header = container.querySelector('thead');
      if (selected && header)
        container.scrollTop += selected.getBoundingClientRect().top - container.getBoundingClientRect().top - header.offsetHeight;
    }
    if (container.getClientRects().length) { alignSelected(); return undefined; }
    // A direct-open dialog has no layout until its parent calls showModal.
    const frame = requestAnimationFrame(alignSelected);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div ref={region} className={`kelvin-reference-grid max-h-[42dvh] overflow-auto overscroll-contain rounded-2xl px-2 ${T.well}`} tabIndex={0} role="region" aria-label={gas + ' P/T rows'}>
    <table className="kelvin-reference-table w-full text-start tabular-nums kelvin-type-caption">
      <caption className="sr-only">{gas} saturation pressure by temperature</caption>
      <thead className={`sticky top-0 ${T.well}`}><tr><th scope="col" className="py-2 text-start">°F</th>
        {rows[0].readings.map(({ phase }) => <th key={phase} scope="col" className="px-1 py-2 text-start">{phase}</th>)}</tr></thead>
      <tbody>{rows.map(({ temp, readings }, i) => {
        const selected = index === i;
        return <tr key={temp} className={selected ? T.C.amber.solid : i % 2 ? T.flatSheet : ''}>
          <th scope="row" className="min-w-[44px] ps-1 text-start font-normal">
            <button type="button" aria-label={temp + ' degrees Fahrenheit'} aria-pressed={selected} onClick={() => onIndex(i)}
              className="min-h-[44px] min-w-[44px] rounded-l-xl px-1 text-start focus-visible:underline focus-visible:decoration-2">
              {selected && <span aria-hidden="true">→ </span>}{temp}°
            </button>
          </th>
          {readings.map(({ phase, reading }) => <td key={phase} className="px-1 py-2">{reading?.label ?? '—'}</td>)}
        </tr>;
      })}</tbody>
    </table>
  </div>;
}

export function PtReferenceContent({ T, initialMode, initialGas = 'R-32', picker, setPicker, afterRead, fixedGas = false }) {
  const [gas, setGas] = useState(() => Object.hasOwn(PT_REFERENCE, initialGas) ? initialGas : 'R-32');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(initialMode);
  const [index, setIndex] = useState(17);
  const heading = useRef(null), chooser = useRef(null), previousPicker = useRef(picker);
  const rows = useMemo(() => ptReferenceRows(gas), [gas]);
  function show(next) {
    if (next) setSearch('');
    setPicker(next);
  }
  useIso(() => {
    if (previousPicker.current === picker) return;
    previousPicker.current = picker;
    const target = picker ? heading.current?.closest('dialog')?.querySelector('header h2') : chooser.current;
    const scroller = (picker ? heading.current : target)?.closest('[data-kelvin-sheet-scroll]');
    if (scroller) scroller.scrollTop = 0;
    target?.focus({ preventScroll: true });
  }, [picker]);
  const needle = search.toLowerCase().replace(/[^a-z0-9]/g, '');
  const gases = PT_REFERENCE_GASES.filter(ref => ref.toLowerCase().replace(/[^a-z0-9]/g, '').includes(needle));
  function choose(ref) { setGas(ref); setIndex(17); show(false); }

  return (
      <PhasePane phase={picker ? 'pick' : 'read'} fadeOnly>
        {picker ? <section ref={heading} className="space-y-2">
          <p className={`kelvin-type-caption ${T.sub}`}>{PT_REFERENCE_COUNT} have readings in the 2026 reference.</p>
          <input type="search" inputMode="search" autoComplete="off" aria-label="Find a refrigerant" placeholder="Search by refrigerant number"
            value={search} onChange={event => setSearch(event.target.value)}
            className={`min-h-11 w-full rounded-full px-3 text-base ${T.well}`} />
          {!gases.length && <p className={`kelvin-type-caption ${T.sub}`}>No matching refrigerants.</p>}
          <ul className="kelvin-identity-group kelvin-sheet-directory">
            {gases.map(ref => <li key={ref}><IdentityRow T={T} identity={gasIdentities[ref] ?? "refrigerant"} title={ref}
              detail={PT_REFERENCE[ref] ? undefined : 'Not in the 2026 P/T chart'} compact onClick={() => choose(ref)} /></li>)}
          </ul>
        </section> : <section className="space-y-3">
          {!fixedGas && <button ref={chooser} type="button" onClick={() => show(true)}
            className={`kelvin-choice-press kelvin-type-label flex min-h-11 items-center justify-between gap-2 w-full rounded-full px-3 kelvin-canvas-control kelvin-glass-clear`}>
            <Table2 size={16} aria-hidden="true" className="shrink-0" /><span className="flex-1 text-start">Refrigerant · {gas}</span><NavigationGlyph direction="picker" size={16} />
          </button>}
          {rows.length ? <>
            <SegmentedSwitch T={T} label="View pressure and temperature" options={[[ 'curve', 'Curve' ], [ 'table', 'Table' ]]} active={mode} onChange={setMode} surface="compact" />
            {mode === 'curve' ? <ReferenceCurve T={T} rows={rows} gas={gas} index={Math.min(index, rows.length - 1)} onIndex={setIndex} />
              : <ReferenceTable T={T} rows={rows} gas={gas} index={Math.min(index, rows.length - 1)} onIndex={setIndex} />}
          </> : <p className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>{gas} is listed in the manual’s refrigerant directory, but the 2026 P/T chart has no pressure–temperature values for it.</p>}
          {gas === 'R-441A' && <p className={`kelvin-type-caption ${T.sub}`}>The printed manual and ESCO’s online chart give different readings for R-441A. This view uses the online chart. Use the chart supplied with your question.</p>}
          {gas === 'R-124' && <p className={`kelvin-type-caption ${T.sub}`}>At −25°F, the printed manual shows 11.8 in. Hg for R-124; ESCO’s online chart shows 17.8 in. Hg. This view uses the online chart. Use the chart supplied with your question.</p>}
          {afterRead}
          <a className={`inline-flex items-center min-h-11 kelvin-type-caption underline ${T.sub}`} href={ESCO_PT_URL} target="_blank" rel="noopener noreferrer">Source: ESCO 2026 chart ↗</a>
        </section>}
      </PhasePane>
  );
}

export default function PtReferenceBrowser({ T, initialMode = 'table', initialGas, title = 'All P/T refrigerants', showCount = true }) {
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const opener = useRef(null);
  return <>
    <IdentityRow T={T} identity="ptTable" title={title} value={showCount ? PT_REFERENCE_COUNT : undefined} compact
      onClick={event => { opener.current = event.currentTarget; setOpen(true); }} />
    <ChoiceSheet material={picker ? "clear" : undefined} T={T} open={open} label={picker ? "Choose refrigerant" : "ESCO 2026 P/T reference"} studyHeight containPageScroll
      onBack={picker ? () => setPicker(false) : undefined} backLabel="Back to reference" returnFocusRef={opener}
      onEscape={picker ? () => setPicker(false) : undefined} onClose={() => { setOpen(false); setPicker(false); }}>
      <PtReferenceContent T={T} initialMode={initialMode} initialGas={initialGas} picker={picker} setPicker={setPicker} />
    </ChoiceSheet>
  </>;
}
