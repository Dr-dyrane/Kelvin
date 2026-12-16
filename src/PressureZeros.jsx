import { useState } from 'react';

const references = [
  { label: 'Perfect vacuum', reading: '0 psia', x: 82,
    detail: 'Absolute pressure starts at perfect vacuum. This is a reference point, not an evacuation target. A micron gauge measures very low absolute pressure.' },
  { label: 'Surrounding air', reading: '0 psig', x: 174,
    detail: 'Gauge pressure starts at the local air pressure. The same air is about 14.7 psia at standard atmosphere; actual air pressure varies.' },
];

export function PressureZerosDrawing({ selected, tone = 'var(--kelvin-blue-data)' }) {
  return <g aria-hidden="true">
    <path d="M30 43H226m-6-5 6 5-6 5" stroke="currentColor" strokeOpacity=".42" />
    {references.map(({ label, reading, x }, i) => <g key={label}>
      <path d={`M${x} 36v14`} stroke="currentColor" />
      <circle cx={x} cy="43" r="5" fill={tone} stroke="currentColor" strokeWidth="1.5" />
      {i === selected && <circle cx={x} cy="43" r="10" stroke="currentColor" strokeWidth="1.5" />}
      <text x={x} y="25" textAnchor="middle" fontSize="11" fill="currentColor" stroke="none">{i === 1 ? 'Local air' : label}</text>
      <text x={x} y="66" textAnchor="middle" fontSize="12" fill="currentColor" stroke="none">{reading}</text>
    </g>)}
    <text x="128" y="88" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none">Increasing pressure →</text>
  </g>;
}

export default function PressureZeros({ T, sfx }) {
  const [selected, setSelected] = useState(1);
  return <section className="kelvin-copy-group min-w-0" aria-label="Compare the pressure zeros">
    <svg className="kelvin-study-vignette" viewBox="0 -4 256 104" aria-hidden="true" focusable="false"
      fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <PressureZerosDrawing selected={selected} />
    </svg>
    <p className={`kelvin-type-callout tabular-nums ${T.sub}`}>At standard atmosphere, the same air reads 0 psig and about 14.7 psia. Perfect vacuum is 0 psia.</p>
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose a pressure reference">
      {references.map(({ label }, i) => <button key={label} type="button" aria-pressed={i === selected}
        onClick={() => { if (i !== selected) { sfx.tap(); setSelected(i); } }}
        className={`kelvin-choice-press min-h-11 min-w-0 whitespace-normal rounded-xl px-2 py-2 kelvin-type-label ${i === selected ? T.C.blue.soft : T.chip}`}>{label}</button>)}
    </div>
    <p className="kelvin-type-callout" aria-live="polite">{references[selected].detail}</p>
  </section>;
}
