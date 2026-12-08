import { useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Table2 } from 'lucide-react';
import ChoiceSheet from './ChoiceSheet.jsx';
import { PhasePane, SegmentedSwitch } from './learningUI.jsx';
import { IdentityRow } from './StudyIdentity.jsx';
import { REFRIGERANTS } from './refrigerants.js';
import { refrigerantIdentity } from './studyIdentity.js';
import { useIso } from './appHooks.js';
import { ESCO_PT_URL } from './escoPt2026.js';
import { PT_REFERENCE, PT_REFERENCE_COUNT, PT_REFERENCE_GASES, ptReferenceRows } from './ptReferenceSeries.js';

const gasIdentities = Object.fromEntries(REFRIGERANTS.map(({ ref, family }) => [ref, refrigerantIdentity(family)]));

function ReferenceCurve({ T, gas, rows, index, onIndex }) {
  const points = rows.flatMap(({ readings }) => readings.map(({ reading }) => reading?.gaugeEquivalent).filter(value => value != null));
  const first = rows[0].temp, last = rows.at(-1).temp;
  const low = Math.min(...points), high = Math.max(...points);
  const x = temp => 47 + 265 * (temp - first) / (last - first);
  const y = pressure => 135 - 115 * (pressure - low) / (high - low || 1);
  const active = rows[index];
  const names = rows[0].readings;
  const tones = ['var(--kelvin-blue-data)', 'var(--kelvin-amber-soft-ink)'];
  return <div className="min-w-0 space-y-2">
    <figure className={`rounded-2xl px-2 py-1 ${T.well}`}>
      <svg viewBox="0 0 330 165" role="img" aria-label={`${gas} saturation curve, temperature in Fahrenheit and gauge pressure in psig equivalent`}
        className="block w-full h-auto tabular-nums" fill="none">
        <path d="M47 18v117h265" stroke="currentColor" opacity=".4"/>
        <path d={`M${x(active.temp)} 18v117`} stroke="currentColor" opacity=".5" strokeDasharray="4 4"/>
        {names.map(({ phase }, c) => {
          let pen = false;
          const path = rows.map(({ temp, readings }) => {
            const p = readings[c].reading?.gaugeEquivalent;
            if (p == null) { pen = false; return ''; }
            const move = pen ? 'L' : 'M';
            pen = true;
            return move + x(temp) + ' ' + y(p);
          }).join(' ');
          const current = active.readings[c].reading?.gaugeEquivalent;
          return <g key={phase} stroke={tones[c]} strokeWidth="2.5">
            <path d={path} strokeDasharray={c ? '5 4' : undefined} />
            {current != null && <circle cx={x(active.temp)} cy={y(current)} r="4" fill={tones[c]} />}
          </g>;
        })}
        <g fill="currentColor" fontSize="10">
          <text x="42" y="24" textAnchor="end">{high.toFixed(0)}</text>
          <text x="42" y="136" textAnchor="end">{low.toFixed(0)}</text>
          <text x="47" y="151" textAnchor="middle">{first}°</text>
          <text x="311" y="151" textAnchor="middle">{last}°F</text>
          <text x="49" y="13">psig equivalent</text>
        </g>
      </svg>
    </figure>
    <label className="kelvin-type-caption block">Temperature · <strong>{active.temp}°F</strong>
      <input type="range" min={0} max={rows.length - 1} value={index} onChange={event => onIndex(Number(event.target.value))}
        aria-valuetext={active.temp + ' degrees Fahrenheit'} className="block min-h-[44px] w-full accent-[var(--kelvin-blue-data)] rounded-full focus-visible:outline-2 focus-visible:outline-offset-2" />
    </label>
    <dl className={`kelvin-identity-group ${T.well}`}>
      {active.readings.map(({ phase, reading }) => <div key={phase} className="kelvin-identity-fact">
        <dt className="kelvin-identity-row-label kelvin-type-label">{phase}{phase === 'Bubble' ? ' · Solid' : phase === 'Dew' ? ' · Dashed' : ''}</dt>
        <dd className="kelvin-identity-value tabular-nums kelvin-type-caption">{reading?.label ?? 'Not listed'}</dd>
      </div>)}
    </dl>
    <p className={`kelvin-type-caption ${T.sub}`}>The curve connects published points. Vacuum is below zero on the plot; readings keep the source’s units.</p>
  </div>;
}

function ReferenceTable({ T, rows, gas, index, onIndex }) {
  const region = useRef(null);
  useIso(() => {
    const container = region.current;
    const selected = container?.querySelector('button[aria-pressed="true"]')?.closest('tr');
    const header = container?.querySelector('thead');
    if (!selected || !header) return;
    container.scrollTop += selected.getBoundingClientRect().top - container.getBoundingClientRect().top - header.offsetHeight;
  }, []);
  return <div ref={region} className={`max-h-[42dvh] overflow-auto overscroll-contain rounded-2xl px-2 ${T.well}`} tabIndex={0} role="region" aria-label={gas + ' P/T rows'}>
    <table className="w-full text-start tabular-nums kelvin-type-caption">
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

export function PtReferenceContent({ T, initialMode, picker, setPicker }) {
  const [gas, setGas] = useState('R-32');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(initialMode);
  const [index, setIndex] = useState(17);
  const heading = useRef(null), chooser = useRef(null), previousPicker = useRef(picker);
  const rows = ptReferenceRows(gas);
  function show(next) {
    if (next) setSearch('');
    setPicker(next);
  }
  useIso(() => {
    if (previousPicker.current === picker) return;
    previousPicker.current = picker;
    const target = picker ? heading.current : chooser.current;
    const scroller = target?.closest('[data-kelvin-sheet-scroll]');
    if (scroller) scroller.scrollTop = 0;
    target?.focus({ preventScroll: true });
  }, [picker]);
  const needle = search.toLowerCase().replace(/[^a-z0-9]/g, '');
  const gases = PT_REFERENCE_GASES.filter(ref => ref.toLowerCase().replace(/[^a-z0-9]/g, '').includes(needle));
  function choose(ref) { setGas(ref); setIndex(17); show(false); }

  return (
      <PhasePane phase={picker ? 'pick' : 'read'} fadeOnly>
        {picker ? <section className="space-y-2">
          <button type="button" onClick={() => show(false)} className={`kelvin-type-caption flex min-h-11 gap-2 items-center rounded-full px-3 ${T.chip}`}><ArrowLeft size={16} aria-hidden="true" />Back to reference</button>
          <h3 ref={heading} tabIndex={-1} className="kelvin-type-title">Choose refrigerant</h3>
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
          <button ref={chooser} type="button" onClick={() => show(true)}
            className={`kelvin-choice-press kelvin-type-label flex min-h-11 items-center justify-between gap-2 w-full rounded-full px-3 kelvin-canvas-control kelvin-glass-clear`}>
            <Table2 size={16} aria-hidden="true" className="shrink-0" /><span className="flex-1 text-start">Refrigerant · {gas}</span><ChevronRight size={16} aria-hidden="true" />
          </button>
          {rows.length ? <>
            <SegmentedSwitch T={T} label="View pressure and temperature" options={[[ 'curve', 'Curve' ], [ 'table', 'Table' ]]} active={mode} onChange={setMode} surface="compact" />
            {mode === 'curve' ? <ReferenceCurve T={T} rows={rows} gas={gas} index={Math.min(index, rows.length - 1)} onIndex={setIndex} />
              : <ReferenceTable T={T} rows={rows} gas={gas} index={Math.min(index, rows.length - 1)} onIndex={setIndex} />}
          </> : <p className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>{gas} is listed in the manual’s refrigerant directory, but the 2026 P/T chart has no pressure–temperature values for it.</p>}
          <a className={`inline-flex items-center min-h-11 kelvin-type-caption underline ${T.sub}`} href={ESCO_PT_URL} target="_blank" rel="noopener noreferrer">Source: ESCO 2026 chart ↗</a>
        </section>}
      </PhasePane>
  );
}

export default function PtReferenceBrowser({ T, initialMode = 'curve' }) {
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  return <>
    <IdentityRow T={T} identity="ptTable" title="All P/T refrigerants" value={PT_REFERENCE_COUNT} compact
      onClick={() => setOpen(true)} />
    <ChoiceSheet T={T} open={open} label="ESCO 2026 P/T reference" studyHeight containPageScroll
      onEscape={picker ? () => setPicker(false) : undefined} onClose={() => { setOpen(false); setPicker(false); }}>
      <PtReferenceContent T={T} initialMode={initialMode} picker={picker} setPicker={setPicker} />
    </ChoiceSheet>
  </>;
}
