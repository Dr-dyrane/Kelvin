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
    <StudyDisclosure T={T} side="bottom" label="Compare 400 and 500 series">
      <p className="kelvin-type-body"><strong>500 series (azeotropic):</strong> Acts much like one refrigerant, with essentially one saturation temperature at the same pressure near its azeotropic condition. That does not make topping off universally appropriate; follow equipment guidance.</p>
      <p className="kelvin-type-body"><strong>400 series (zeotropic):</strong> The difference between the bubble and dew temperatures at the same pressure is temperature glide. It varies by blend; R-410A has much less glide than R-407C. The blend comes from the supplier. Do not mix it in the field.</p>
      <p className="kelvin-type-body">Withdrawing liquid from the cylinder preserves composition. It does not mean sending unmetered liquid to a compressor. Use the equipment maker’s approved charging procedure and check the exact EPA SNAP listing before retrofitting.</p>
    </StudyDisclosure>
    <a href="https://www.copeland.com/documents/fundamentals-of-refrigeration-en-us-5399996.pdf#page=13" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Copeland · Blend behavior</a>
  </section>;
}

export function BlendTemperatureExample({ T, lens, vapor = false }) {
  const { pressure, bubble, dew, pipe, result } = readings[vapor ? 1 : 0];
  const chart = vapor ? dew : bubble;
  const first = vapor ? pipe : chart;
  const second = vapor ? chart : pipe;
  return <section aria-label={vapor ? 'Dew point' : 'Bubble point'} className="kelvin-copy-group min-w-0">
    <h2 className="kelvin-type-headline tabular-nums">{first}°F − {second}°F = {first - second}°F of {result}.</h2>
    <p className="kelvin-type-callout">{vapor ? 'Use dew point for vapor superheat.' : 'Use bubble point for liquid subcooling.'}</p>
    <dl className={`kelvin-type-caption tabular-nums ${T.sub}`}>
      <div className="flex flex-wrap items-baseline gap-x-2"><dt className="kelvin-weight-medium">R-454B</dt><dd>{pressure} psig</dd></div>
      <div className="flex flex-wrap items-baseline gap-x-2"><dt className="kelvin-weight-medium">{vapor ? 'Dew' : 'Bubble'}</dt><dd>{chart}°F</dd></div>
      <div className="flex flex-wrap items-baseline gap-x-2"><dt className="kelvin-weight-medium">{lens === 'exam' ? 'Measured pipe' : 'Pipe'}</dt><dd>{pipe}°F</dd></div>
    </dl>
    <p className={`kelvin-type-caption ${T.sub}`}>At this pressure, bubble is {bubble}°F and dew is {dew}°F. Glide is the {dew - bubble}°F gap. These are practice readings, not charge targets.</p>
    {vapor && <a href="https://www.yorknow.com/pub/media/documentation/yh4_installguide.pdf#page=43" target="_blank" rel="noreferrer"
      className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>YORK study reference · Table 11</a>}
  </section>;
}
