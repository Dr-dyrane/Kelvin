import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { COMPARE_PRESETS, REFRIGERANTS } from './refrigerants.js';
import { SPRING } from './kelvinTheme.js';

export default function SmartCompareCard({ pair, setPair, T, sfx, lens, inSheet = false }) {
  const [focusIdx, setFocusIdx] = useState(1);
  const gA = REFRIGERANTS.find((r) => r.ref === pair[0]) || REFRIGERANTS[9];
  const gB = REFRIGERANTS.find((r) => r.ref === pair[1]) || REFRIGERANTS[12];
  const active = focusIdx === 0 ? gA : gB;
  const maxGwp = Math.max(gA.gwpNum, gB.gwpNum, 10);
  const pctDelta = gA.gwpNum > 0 ? Math.round(((gB.gwpNum - gA.gwpNum) / gA.gwpNum) * 100) : 0;
  const surface = inSheet ? T.sheetCard : T.card;
  const human = lens !== 'exam';

  return (
    <div className={`rounded-[28px] p-4 sm:p-5 space-y-3.5 min-w-0 ${surface}`}>
      {human && <p className={`kelvin-type-callout ${T.sub}`}>Two gases can cool the same room but warm the planet by very different amounts if they escape.</p>}
      <div role="group" aria-label="Gas comparison presets" className="kelvin-rail kelvin-card-rail">
        {COMPARE_PRESETS.map(([a, b]) => (
          <button key={`${a}_${b}`} type="button" onClick={() => { sfx.tap(); setPair([a, b]); setFocusIdx(1); }}
            className={`kelvin-weight-semibold shrink-0 px-3 py-1.5 rounded-full text-[11px] ${pair[0] === a && pair[1] === b ? T.C.blue.solid : T.chip}`}>
            {a} ⇄ {b}
          </button>
        ))}
      </div>
      <div className={`rounded-2xl p-2 flex items-center justify-between gap-2 min-w-0 ${T.well}`}>
        <select aria-label="Gas A" value={gA.ref} onChange={(e) => { sfx.tap(); setPair([e.target.value, gB.ref]); setFocusIdx(0); }}
          className={`flex-1 min-w-0 h-10 px-2.5 rounded-xl kelvin-type-label focus-visible:outline-2 ${focusIdx === 0 ? T.C.blue.solid : surface}`}>
          {REFRIGERANTS.map((r) => <option key={r.ref} value={r.ref} className="text-black bg-white">{r.ref} ({r.ashrae})</option>)}
        </select>
        <button type="button" onClick={() => { sfx.pair(); setFocusIdx(focusIdx === 0 ? 1 : 0); }}
          className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${T.C.amber.solid}`} title="Switch which gas to look at" aria-label="Switch which gas to look at">
          <ArrowLeftRight className="w-4 h-4 text-[#111827]" />
        </button>
        <select aria-label="Gas B" value={gB.ref} onChange={(e) => { sfx.tap(); setPair([gA.ref, e.target.value]); setFocusIdx(1); }}
          className={`flex-1 min-w-0 h-10 px-2.5 rounded-xl kelvin-type-label focus-visible:outline-2 ${focusIdx === 1 ? T.C.emerald.solid : surface}`}>
          {REFRIGERANTS.map((r) => <option key={r.ref} value={r.ref} className="text-black bg-white">{r.ref} ({r.ashrae})</option>)}
        </select>
      </div>
      <div className={`rounded-2xl p-3.5 space-y-2 ${T.well}`}>
        <div className="kelvin-weight-medium flex items-center justify-between gap-2 text-xs ">
          <span>{human ? 'Heat trapped over 100 years' : '100-year global warming potential (GWP)'}</span>
          <span className={`kelvin-weight-semibold px-2.5 py-0.5 rounded-full text-[11px] tabular-nums ${pctDelta <= 0 ? T.C.emerald.solid : T.C.amber.solid}`}>
            {gA.gwp} → {gB.gwp} ({pctDelta <= 0 ? `${pctDelta}%` : `+${pctDelta}%`})
          </span>
        </div>
        {[[gA, 'bg-[#0066CC]'], [gB, 'bg-[#16A34A]']].map(([g, bar]) => (
          <div key={g.ref} className="space-y-1">
            <div className="kelvin-weight-semibold flex justify-between text-[11px] tabular-nums"><span>{g.ref}{human ? '' : ' (' + g.family + ')'}</span><span>{human ? g.gwp + '× CO₂' : 'GWP ' + g.gwp}</span></div>
            <div className="h-2.5 rounded-full bg-black/15 overflow-hidden">
              <div style={{ width: `${Math.max(4, Math.round((g.gwpNum / maxGwp) * 100))}%`, transition: `width 300ms ${SPRING}` }} className={`h-full rounded-full ${bar}`} />
            </div>
          </div>
        ))}
      </div>
      {!human && <div className={`rounded-2xl p-3.5 flex items-center justify-between gap-2 ${T.well}`}>
        <div className="min-w-0">
          <div className="kelvin-weight-medium text-[10px] uppercase opacity-70">ASHRAE 34 &amp; 104°F Tier</div>
          <div className="kelvin-weight-medium text-xs mt-0.5 truncate">{gA.ashrae} → {gB.ashrae} • {gB.pressure} PSI</div>
        </div>
        <span className={`kelvin-weight-medium shrink-0 px-3 py-1 rounded-full text-[11px] ${gB.ashrae === 'A3' ? T.C.red.solid : gB.ashrae.includes('2') ? T.C.amber.solid : T.C.emerald.solid}`}>
          {gB.ashrae.includes('2L') ? '≤10 cm/s' : gB.ashrae === 'A3' ? 'High Flam.' : 'ODP ' + gB.odp}
        </span>
      </div>}
      {human && <div className={`kelvin-weight-medium rounded-2xl p-3 text-xs ${T.well}`}>{active.ref} is used in {active.use.toLowerCase()}. In Exam, see the safety label and service rule.</div>}
      {!human && <button type="button" onClick={() => { sfx.tap(); setFocusIdx(focusIdx === 0 ? 1 : 0); }}
        className={`w-full rounded-2xl p-3.5 text-left transition-all ${focusIdx === 0 ? T.C.blue.soft : T.C.emerald.soft}`}>
        <div className="kelvin-weight-medium flex items-center justify-between text-[10px] uppercase opacity-80">
          <span>Charging &amp; Service Rule • {active.ref}</span><span>Tap to Flip ⇄</span>
        </div>
        <p className="kelvin-type-caption mt-1 ">{active.rule}</p>
      </button>}
    </div>
  );
}
