import { useState } from 'react';

const sides = [
  { label: 'Entering air', text: 'Outdoor ambient is measured in the air entering the condenser, away from the warm discharge air.' },
  { label: 'Leaving air', text: 'This air has already picked up heat at the coil. Its temperature is not outdoor ambient.' },
];

export function CondenserAirflowDrawing({ selected }) {
  const labelStyle = { fill: 'currentColor', stroke: 'none', fontSize: 11, textAnchor: 'middle' };
  return <g aria-hidden="true">
    <rect x="108" y="12" width="40" height="59" rx="12" strokeOpacity=".29" fill="currentColor" fillOpacity=".04" />
    <path d="M117 24h22v11h-22v11h22v11h-22" strokeOpacity=".82" />
    {sides.map(({ label }, i) => <g key={label}>
      {selected === i && <rect x={i ? 158 : 19} y="27" width="78" height="27" rx="10"
        stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />}
      <path d={i ? 'M168 40h56m-7-6 7 6-7 6' : 'M28 40h64m-7-6 7 6-7 6'} strokeOpacity=".85" />
      <text x={i ? 195 : 59} y="68" style={labelStyle}>{label}</text>
    </g>)}
    <text x="128" y="87" style={labelStyle}>Condenser</text>
  </g>;
}

export default function CondenserAirflow({ T, sfx, lead }) {
  const [selected, setSelected] = useState(0);
  return <section className="kelvin-copy-group min-w-0" aria-label="Compare both sides of the condenser">
    <svg className="kelvin-study-vignette" viewBox="0 -4 256 104" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <CondenserAirflowDrawing selected={selected} />
    </svg>
    {lead}
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose an airflow location">
      {sides.map(({ label }, i) => <button key={label} type="button" aria-pressed={selected === i}
        onClick={() => { if (selected !== i) { sfx.tap(); setSelected(i); } }}
        className={`kelvin-choice-press min-h-11 min-w-0 whitespace-normal rounded-xl px-2 py-2 kelvin-type-label ${i === selected ? T.C.blue.soft : T.chip}`}>
        {label}
      </button>)}
    </div>
    <p className="kelvin-type-callout" aria-live="polite">{sides[selected].text}</p>
  </section>;
}
