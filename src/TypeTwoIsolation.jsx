import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSafetyExample from './TypeTwoSafetyExample.jsx';
import { MAJOR_REPAIR_EXAMPLE } from './typeTwoServiceRules.js';
import { ISOLATION_CHOICES } from './typeTwoIsolation.js';

export function IsolationCircuitArt({ split, preview = false }) {
  const id = useId();
  const ink = 'var(--kelvin-inset-ink)';
  const amber = 'var(--kelvin-amber-soft-ink)';
  const blue = 'var(--kelvin-blue-data)';
  return <svg aria-hidden="true" focusable="false" viewBox={preview ? "0 0 300 110" : "0 0 300 90"} className={preview ? "kelvin-study-vignette" : "h-auto w-full max-w-[23rem]"}>
      <defs>
        {[amber, blue].map((tone, i) => <linearGradient key={tone} id={id + '-' + i} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={tone} stopOpacity=".65"/><stop offset="1" stopColor={tone} stopOpacity=".17"/>
        </linearGradient>)}
      </defs>
      <g data-isolation-circuit="">
      {[0, 1].map(i => <g key={i} transform={`translate(${150 * i} 0)`}>
        <ellipse cx="75" cy="75" rx="49" ry="7" fill={i ? blue : amber} opacity=".14"/>
        <path d="M36 36l12-12h72l-12 12z" fill={i ? blue : amber} opacity=".48"/>
        <path d="m108 36 12-12v38l-12 10z" fill={i ? blue : amber} opacity=".26"/>
        <rect x="36" y="36" width="72" height="36" rx="7" fill={`url(#${id}-${i})`}/>
        <path d="M45 58c0-7 6-13 13-13h25c7 0 12 6 12 13s-5 9-12 9H58c-7 0-13-2-13-9z"
          fill="none" stroke={ink} strokeOpacity=".55" strokeWidth="2"/>
      </g>)}
      <path d="M52 45V17h19m11 0h3v28" fill="none" stroke={amber} strokeWidth="2.8" strokeLinecap="round"/>
      <path d="m74 13 3-4m0 9 6 1m-7 3 3 5" fill="none" stroke={amber} strokeWidth="2" strokeLinecap="round"/>
      {!split ? <path d="M120 51h66" fill="none" stroke={ink} strokeOpacity=".65" strokeWidth="3"/>
        : <g data-isolation-split="" className={preview ? undefined : "kelvin-mission-reveal"} fill="none" strokeWidth="3" strokeLinecap="round">
          <path d="M120 51h18m0-5v10" stroke={amber}/>
          <path d="M186 51h-18m0-5v10" stroke={blue}/>
          <path d="M153 13v60" stroke={ink} strokeOpacity=".46" strokeWidth="1.5" strokeDasharray="3 4"/>
        </g>}
      </g>
      {preview && <g fill={ink} fontSize="13" fontWeight="650" textAnchor="middle">
        <text x="75" y="101">Leaking part</text>
        <text x="225" y="101">Nonleaking part</text>
      </g>}
  </svg>;
}

function Circuit({ split, T }) {
  return <figure className="kelvin-isolation-art kelvin-mission-preview kelvin-core-bench grid justify-items-center rounded-[23px] px-2 py-2">
    <IsolationCircuitArt split={split} />
    <figcaption className="kelvin-isolation-labels grid w-full max-w-[23rem]">
      {[
        ['Left', 'Leaking part', 'Exception applies'],
        ['Right', 'Nonleaking part', 'Normal target'],
      ].map(([side, label, result]) => <div key={side} className="min-w-0">
        <span className="block kelvin-type-label"><span className={`kelvin-isolation-side ${T.sub}`}>{side}: </span><span>{label}</span></span>
        {split && <span className={`block kelvin-type-caption ${T.sub}`}>{result}</span>}
      </div>)}
    </figcaption>
  </figure>;
}

export default function TypeTwoIsolation({ revealed, T, lens, onPick, onReset }) {
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">
      In this example, a leak makes the normal recovery target unattainable. The leaking part can be isolated, so the exception applies only there. See how the two parts are treated.
    </p>}
    <Circuit split={revealed} T={T} />
    {!revealed ? <div role="group" aria-label="Explore where the exception applies" className="grid gap-2">
      {ISOLATION_CHOICES.map(({ id, label }) => <button key={id} type="button"
        className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 py-2 kelvin-type-label ${T.chip}`}
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{label}</button>)}
    </div> : <>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${T.well}`}>
        Isolate the leaking part where possible. Here, the nonleaking part still has to meet its normal target if it will be opened or disposed of. For the leaking component, go as low as possible without substantial contamination and never above 0 psig.
      </p>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Section 608 exception' : 'What the exception allows'}>
        <p className="kelvin-type-callout">Use this exception when the leak makes the normal target unattainable or would substantially contaminate the recovered refrigerant.</p>
       </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Reset the diagram</button>
    </>}
    <TypeTwoSafetyExample T={T} example={MAJOR_REPAIR_EXAMPLE} />
  </>;
}
