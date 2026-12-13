import { useId, useState } from 'react';
import { StudyDisclosure } from './StudyControls.jsx';
import { PhasePane } from './learningUI.jsx';

const readings = [
  { label: 'Liquid line', pressure: 225, bubble: 80, dew: 83, pipe: 73, point: 'bubble', result: 'subcooling' },
  { label: 'Vapor line', pressure: 160, bubble: 60, dew: 62, pipe: 70, point: 'dew', result: 'superheat' },
];

export function BlendCompositionRecall({ T }) {
  return <section aria-label="Recall what changes in a blend" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">After a vapor leak, the mix left behind may have a different ratio of refrigerants. Is that temperature glide or fractionation?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your blend answer">
      <p className="kelvin-type-body">Fractionation. The ratio changed because the parts did not leave in equal proportions. Glide describes a range of temperatures during a phase change at one pressure.</p>
    </StudyDisclosure>
  </section>;
}

export default function BlendWorkedExample({ T, lens }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const { pressure, bubble, dew, pipe, point, result } = readings[index];
  const liquid = point === 'bubble';
  const first = liquid ? bubble : pipe;
  const second = liquid ? pipe : dew;

  return <>
  <section aria-labelledby={id + '-blend'} className="kelvin-copy-group min-w-0">
    <h3 id={id + '-blend'} className="kelvin-type-headline">Why the mix can change</h3>
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'In a zeotropic blend, liquid and vapor at equilibrium can have different compositions. Removing vapor alone can change the composition of what remains.'
      : 'Imagine two refrigerants in one cylinder. One enters the vapor more readily. That makes the vapor richer in that ingredient, so removing only vapor can change the mix left behind.'}</p>
    <p className={`kelvin-type-callout ${T.sub}`}>That change in proportions is fractionation. It’s why a zeotropic blend is normally drawn from the cylinder as liquid, following the equipment manufacturer’s instructions for charging.</p>
    <a href="https://www.copeland.com/documents/fundamentals-of-refrigeration-en-us-5399996.pdf#page=13" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland · Blend behavior</a>
  </section>
  <section aria-labelledby={id} className={`kelvin-study-flow rounded-2xl p-3 ${T.sheetCard}`}>
    <header className="kelvin-copy-group">
      <h3 id={id} className="kelvin-type-headline">One pressure, two temperatures</h3>
      <p className={`kelvin-type-callout ${T.sub}`}>Glide is the gap between bubble and dew temperatures at one pressure. Use bubble point for liquid subcooling and dew point for vapor superheat.</p>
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
  </section>
  </>;
}
