import { useState } from 'react';

const paths = [
  { label: 'Receiver', line: 'Liquid line', from: 'Condenser', to: 'Metering device', detail: 'The receiver stores liquid leaving the condenser and supplies the liquid line.' },
  { label: 'Suction accumulator', line: 'Suction line', from: 'Evaporator', to: 'Compressor', detail: 'The accumulator catches returning liquid so it does not reach the compressor in a surge.' },
];

export default function VesselLines({ T, sfx }) {
  const [selected, setSelected] = useState(0);
  const route = paths[selected];
  return <section className="kelvin-copy-group min-w-0" aria-label="Trace the two vessel locations">
    <p className={`kelvin-type-caption ${T.sub}`}>When fitted: receiver on the liquid line, accumulator on the suction line.</p>
    <div className="grid gap-2" role="group" aria-label="Choose a vessel to trace">
      {paths.map((path, index) => <button key={path.label} type="button" aria-pressed={selected === index}
        onClick={() => { if (selected !== index) { sfx.tap(); setSelected(index); } }}
        className={`kelvin-choice-press min-h-11 rounded-xl px-3 py-2 text-left kelvin-type-label ${selected === index ? T.C.blue.soft : T.chip}`}>
        {path.label}
      </button>)}
    </div>
    <div className={`kelvin-copy-group rounded-xl p-3 ${T.well}`} aria-live="polite">
      <p className={`kelvin-type-caption ${T.sub}`}>{route.line}</p>
      <ol className="grid gap-1 kelvin-type-label" aria-label={route.line + ' order'}>
        <li>{route.from}</li>
        <li className="flex items-baseline gap-2"><span aria-hidden="true">↓</span>{route.label}</li>
        <li className="flex items-baseline gap-2"><span aria-hidden="true">↓</span>{route.to}</li>
      </ol>
      <p className="kelvin-type-callout">{route.detail}</p>
    </div>
  </section>;
}
