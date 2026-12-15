import { useId } from 'react';
import { StudyDisclosure } from './StudyControls.jsx';

const readings = [
  { pressure: 225, bubble: 80, dew: 83, pipe: 73, result: 'subcooling' },
  { pressure: 160, bubble: 60, dew: 62, pipe: 70, result: 'superheat' },
];

export function BlendCompositionRecall({ T }) {
  return <section aria-label="Recall what changes in a blend" className="kelvin-copy-group min-w-0">
    <p className="kelvin-type-callout">After a vapor leak, the mix left behind may have a different ratio of refrigerants. Is that temperature glide or fractionation?</p>
    <StudyDisclosure T={T} side="bottom" label="Check your blend answer">
      <p className="kelvin-type-body">Fractionation. The ratio changed because the parts did not leave in equal proportions. Glide describes a range of temperatures during a phase change at one pressure.</p>
    </StudyDisclosure>
  </section>;
}

export function BlendCompositionExample({ T, lens }) {
  const id = useId();
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">Why the mix can change</h2>
    <p className={`kelvin-type-callout ${T.sub}`}>{lens === 'exam'
      ? 'In a zeotropic blend, liquid and vapor can have different compositions. Removing only vapor can change the mix left behind.'
      : 'One ingredient can enter the vapor more easily than another. Removing only vapor can change the mix left behind.'}</p>
    <p className={`kelvin-type-caption ${T.sub}`}>That’s fractionation. A zeotropic blend is normally drawn from the cylinder as liquid, following the manufacturer’s instructions.</p>
    <a href="https://www.copeland.com/documents/fundamentals-of-refrigeration-en-us-5399996.pdf#page=13" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland · Blend behavior</a>
  </section>;
}

export function BlendTemperatureExample({ T, lens, vapor = false }) {
  const id = useId();
  const { pressure, bubble, dew, pipe, result } = readings[vapor ? 1 : 0];
  const chart = vapor ? dew : bubble;
  const first = vapor ? pipe : chart;
  const second = vapor ? chart : pipe;
  return <section aria-labelledby={id} className="kelvin-copy-group min-w-0">
    <h2 id={id} className="kelvin-type-title kelvin-weight-medium">{vapor ? 'Dew point' : 'Bubble point'}</h2>
    <p className={`kelvin-type-caption ${T.sub}`}>{vapor ? 'Use dew point for vapor superheat.' : 'Use bubble point for liquid subcooling.'}</p>
    <div className={`kelvin-copy-group rounded-xl p-3 tabular-nums ${T.well}`}>
      <p className="kelvin-type-label">R-454B · {pressure} psig</p>
      <p className={`kelvin-type-caption ${T.sub}`}>{vapor ? 'Dew' : 'Bubble'}: {chart}°F · {lens === 'exam' ? 'Measured pipe' : 'Pipe'}: {pipe}°F</p>
      <p className="kelvin-type-callout">{first}°F − {second}°F = {first - second}°F of {result}.</p>
    </div>
    <p className={`kelvin-type-caption ${T.sub}`}>At this pressure, bubble is {bubble}°F and dew is {dew}°F. Glide is the {dew - bubble}°F gap. These are practice readings, not charge targets.</p>
    {vapor && <a href="https://www.yorknow.com/pub/media/documentation/yh4_installguide.pdf#page=43" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>YORK study reference · Table 11</a>}
  </section>;
}
