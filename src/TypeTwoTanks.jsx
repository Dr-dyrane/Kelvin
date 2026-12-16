import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSightGlassExample from './TypeTwoSightGlassExample.jsx';
import { TANK_LOCATIONS } from './typeTwoTanks.js';

function VesselCutaway({ suction, revealed }) {
  const id = useId();
  const ink = 'var(--kelvin-inset-ink)';
  const vapor = 'var(--kelvin-blue-data)';
  const liquid = 'var(--kelvin-amber-soft-ink)';
  const tone = suction ? vapor : liquid;
  const vessel = suction ? { x: 35, y: 8, width: 32, height: 43, rx: 12 }
    : { x: 23, y: 18, width: 56, height: 28, rx: 13 };
  return <svg viewBox="0 0 104 58" aria-hidden="true" focusable="false" className="w-full h-auto">
    <defs>
      <linearGradient id={id + '-shell'} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={tone} stopOpacity=".71"/><stop offset=".52" stopColor={tone} stopOpacity=".23"/>
        <stop offset="1" stopColor={ink} stopOpacity=".25"/>
      </linearGradient>
      <clipPath id={id + '-vessel'}><rect {...vessel}/></clipPath>
    </defs>
    <ellipse cx="51" cy="52" rx="29" ry="4" fill={tone} opacity=".16"/>
    <path d={suction ? 'M5 17h23q6 0 6 6v4m33 0v-4q0-6 6-6h24'
      : 'M5 25h19m54 12h19'} fill="none" stroke={tone} strokeWidth="3" strokeLinecap="round"/>
    <path d={suction ? 'm94 14 4 3-4 3' : 'm94 34 4 3-4 3'} fill="none" stroke={tone} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
    <rect {...vessel} fill={`url(#${id}-shell)`}/>
    <path d={suction ? 'M43 16q8-4 15-1' : 'M31 24h31'} fill="none" stroke={ink} strokeOpacity=".43" strokeWidth="1.6" strokeLinecap="round"/>
    {revealed && <g clipPath={`url(#${id}-vessel)`} className="kelvin-mission-reveal">
      <path d={suction ? 'M35 39q9-3 15 0t17 0v15H35z' : 'M23 31q14-3 25 0t31 0v18H23z'} fill={liquid} opacity=".62"/>
      {suction && <path d="M36 24h10m10 0h10" stroke={vapor} strokeDasharray="2 2" strokeWidth="1.8"/>}
    </g>}
  </svg>;
}

export default function TypeTwoTanks({ item, revealed, T, lens, onPick, onReset, onExampleMiss }) {
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">Follow the pipe. A receiver, when fitted, stores liquid after the condenser. The suction accumulator catches returning liquid before the compressor. Tap either route to see the difference.</p>}
    <div role="group" aria-label="Two parts of the cooling loop" className="grid gap-2">
      {TANK_LOCATIONS.map(({ id, route, name, job }) => {
        const suction = id === 'suction-line';
        const visual = <>
          <span className="w-[4.5rem] shrink-0"><VesselCutaway suction={suction} revealed={revealed} /></span>
          <span className="min-w-0">
            <span className={`block ${revealed ? 'kelvin-type-caption ' + T.sub : 'kelvin-type-label'}`}>{route}</span>
            {revealed && <>
              <span className="block kelvin-type-label">{name}</span>
              <span className={`block kelvin-type-caption ${T.sub}`}>{job}</span>
            </>}
          </span>
        </>;
        const classes = `min-w-0 min-h-11 w-full flex items-center gap-2 rounded-[20px] p-2 text-start ${T.sheetCard}`;
        return revealed ? <div key={id} className={classes}>{visual}</div>
          : <button key={id} type="button" className={`kelvin-choice-press ${classes}`}
            onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{visual}</button>;
      })}
    </div>
    {revealed && <>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>
        If liquid is returning from the evaporator, look for the accumulator. If liquid just left the condenser, the receiver is the storage vessel.
      </p>
      <TypeTwoSightGlassExample T={T} onExampleMiss={onExampleMiss} />
      <StudyDisclosure T={T} label="High pressure is a clue" side="bottom" fadeEdges>
        <section aria-label="Worked condenser pressure example" className="kelvin-copy-group">
          <p className={`kelvin-type-callout rounded-xl p-3 ${T.well}`}>One high-side reading does not prove what is wrong.</p>
          <p className={`kelvin-type-callout ${T.sub}`}>On one cooler, a stopped condenser fan reduces the coil’s ability to give off heat. On another, air trapped inside the refrigerant circuit can also raise condensing pressure.</p>
          <p className={`kelvin-type-callout ${T.sub}`}>Air not moving across the coil and air trapped inside the pipes are different problems. Use other observations to tell them apart.</p>
        </section>
      </StudyDisclosure>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Circuit reference' : 'Exam wording'}>
        <p className="kelvin-type-callout">{item.exam}</p>
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Reset the diagram</button>
    </>}
  </>;
}
