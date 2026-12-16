import { useState } from 'react';

const clues = [
  { label: 'Indoor airflow', text: 'A blocked return filter can cut the air crossing the evaporator. Less heat reaches the coil; low suction does not by itself prove a low charge.' },
  { label: 'Refrigerant feed', text: 'A restriction can starve the evaporator even when the fan moves air normally. Low suction alone cannot tell these faults apart.' },
];

export function SuctionClueDrawing({ selected }) {
  return <g aria-hidden="true">
    {clues.map(({ label }, i) => <g key={label} transform={`translate(${i * 108} 0)`}>
      <rect x="18" y="12" width="104" height="70" rx="12" fill="currentColor" fillOpacity=".045"
        strokeOpacity={selected === i ? '.9' : '.25'} strokeDasharray={selected === i ? '4 3' : undefined} />
      {i === 0
        ? <path d="M30 39h29m-5-5 5 5-5 5M63 26v26m7-26v26m7-26v26M82 39h20m-6-5 6 5-6 5" />
        : <path d="M29 34h33l10 5-10 5H29m43-5h30m-6-5 6 5-6 5" />}
      <text x="70" y="67" fill="currentColor" stroke="none" fontSize="11" textAnchor="middle">{i ? "Feed side" : label}</text>
    </g>)}
  </g>;
}

export default function SuctionClues({ T, sfx, lead }) {
  const [selected, setSelected] = useState(0);
  return <section className="kelvin-copy-group min-w-0" aria-label="Compare low-suction clues">
    <svg className="kelvin-study-vignette" viewBox="0 -4 256 104" aria-hidden="true" focusable="false"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <SuctionClueDrawing selected={selected} />
    </svg>
    {lead}
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose a low-suction clue">
      {clues.map(({ label }, i) => <button key={label} type="button" aria-pressed={selected === i}
        onClick={() => { if (selected !== i) { sfx.tap(); setSelected(i); } }}
        className={`kelvin-choice-press min-h-11 min-w-0 whitespace-normal rounded-xl px-2 py-2 kelvin-type-label ${i === selected ? T.C.blue.soft : T.chip}`}>{label}</button>)}
    </div>
    <p className="kelvin-type-callout" aria-live="polite">{clues[selected].text}</p>
  </section>;
}
