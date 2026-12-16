import { useState } from 'react';

const modes = [
  { key: 'conduction', label: 'Conduction', sketch: 'Contact', detail: 'Heat crosses the metal wall of a coil by conduction. The metal doesn’t have to move.' },
  { key: 'convection', label: 'Convection', sketch: 'Airflow', detail: 'A fan moves warm room air across the cooler coil. The moving air carries heat to it: forced convection.' },
  { key: 'radiation', label: 'Radiation', sketch: 'Waves', detail: 'Sunlight coming through a window warms the floor. The energy travels as electromagnetic waves, not as moving air.' },
];

export function HeatTransferDrawing({ selected, tone = 'var(--kelvin-red-cue)' }) {
  return <g aria-hidden="true">
    {modes.map(({key,sketch},i) => <g key={key} transform={`translate(${51 + i * 71} 0)`}>
      <rect x="-32" y="15" width="64" height="56" rx="12" fill={tone} fillOpacity={selected === key ? '.16' : '.07'}
        stroke="currentColor" strokeOpacity={selected === key ? '.85' : '.3'} strokeDasharray={selected === key ? '4 3' : undefined} />
      {i === 0 ? <>
        <rect x="-4" y="25" width="8" height="27" rx="2" fill={tone} fillOpacity=".3" />
        <path d="M-23 38H21m-4-4 4 4-4 4" stroke={tone} />
      </> : i === 1
        ? <path d="M-22 30h18q6 0 6-5m-24 13h44m-4-4 4 4-4 4m-40 5h18q6 0 6 5" stroke={tone} />
        : <path d="M-22 38q5-12 11 0t11 0t11 0t11 0m-4-4 4 4-4 4" stroke={tone} />}
      <text x="0" y="65" textAnchor="middle" fontSize="10" stroke="none" fill="currentColor">{sketch}</text>
    </g>)}
  </g>;
}

export default function HeatTransferModes({ T, sfx, lead }) {
  const [selected, setSelected] = useState('conduction');
  return <section className="kelvin-copy-group min-w-0" aria-label="Compare three ways heat moves">
    <svg className="kelvin-study-vignette" viewBox="0 -4 256 96" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <HeatTransferDrawing selected={selected} />
    </svg>
    {lead}
    <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a heat-transfer mode">
      {modes.map(({key,label}) => <button key={key} type="button" aria-pressed={key === selected}
        onClick={() => { if (key !== selected) { sfx.tap(); setSelected(key); } }}
        className={`kelvin-choice-press min-h-11 flex-auto rounded-xl px-2 py-2 kelvin-type-label ${key === selected ? T.C.blue.soft : T.chip}`}>{label}</button>)}
    </div>
    <p className="kelvin-type-callout" aria-live="polite">{modes.find(({key})=>key===selected).detail}</p>
  </section>;
}
