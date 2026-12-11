import { useId, useState } from 'react';
import { PhasePane } from './learningUI.jsx';

const readings = [
  { label: 'Liquid line', pressure: 225, bubble: 80, dew: 83, pipe: 73, point: 'bubble', result: 'subcooling' },
  { label: 'Vapor line', pressure: 160, bubble: 60, dew: 62, pipe: 70, point: 'dew', result: 'superheat' },
];

export default function BlendWorkedExample({ T, lens }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const { pressure, bubble, dew, pipe, point, result } = readings[index];
  const liquid = point === 'bubble';
  const first = liquid ? bubble : pipe;
  const second = liquid ? pipe : dew;

  return <section aria-labelledby={id} className={`kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`}>
    <header className="kelvin-copy-group">
      <h3 id={id} className="kelvin-type-headline">One pressure, two temperatures</h3>
      <p className={`kelvin-type-callout ${T.sub}`}>Use bubble point for liquid subcooling and dew point for vapor superheat.</p>
    </header>
    <div role="group" aria-label="Worked examples" className="grid grid-cols-2 gap-1.5">
      {readings.map(({ label }, i) => <button type="button" key={label} aria-pressed={i === index}
        onClick={() => setIndex(i)} className={`kelvin-choice-press min-w-0 min-h-11 rounded-full px-2 py-2 kelvin-type-caption ${i === index ? T.C.blue.soft : T.well}`}>
        {label}
      </button>)}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <PhasePane phase={point} fadeOnly>
        <div className={`kelvin-copy-group rounded-xl p-3 ${T.well}`}>
          <p className="kelvin-type-label tabular-nums">R-454B · {pressure} psig</p>
          <dl className="space-y-1 tabular-nums">
            {[['Bubble point', bubble], ['Dew point', dew], [lens === 'exam' ? 'Measured line temperature' : 'Pipe thermometer', pipe]].map(([label, value], i) =>
              <div key={label} className={`kelvin-type-callout ${i === (liquid ? 0 : 1) ? T.C.blue.soft + ' rounded-lg px-2 py-1' : T.sub + ' px-2'}`}>
                <dt className="inline">{label}: </dt><dd className="inline">{value}°F</dd>
                {i === (liquid ? 0 : 1) && <span> · Use this chart value</span>}
              </div>
            )}
          </dl>
          <p className="kelvin-type-callout tabular-nums">{first}°F − {second}°F = {first - second}°F of {result}.</p>
        </div>
      </PhasePane>
    </div>
    <p className={`kelvin-type-caption ${T.sub}`}>Separate practice readings, not charge targets.</p>
    <a href="https://www.yorknow.com/pub/media/documentation/yh4_installguide.pdf#page=43" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>YORK study reference · Table 11</a>
  </section>;
}
