import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { ptReferenceRows } from './ptReferenceSeries.js';
import { gaugeToAbsolute, STANDARD_ATMOSPHERE_PSI } from './pressureReference.js';

const { reading } = ptReferenceRows('R-123').find(row => row.temp === 104).readings[0];

export default function ChillerClassificationExample({ T }) {
  const absolute = gaugeToAbsolute(reading.gaugeEquivalent, STANDARD_ATMOSPHERE_PSI).toFixed(1);
  return <StudyDisclosure T={T} label="What makes a chiller low-pressure?">
    <section aria-label="Worked low-pressure classification example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A chiller’s size doesn’t tell you its pressure class. Use the refrigerant’s liquid saturation pressure at 104°F, in absolute pressure.</p>
      <dl className={`min-w-0 space-y-1 rounded-2xl p-3 tabular-nums ${T.well}`}>
        <dt className="kelvin-type-caption">R-123 · ESCO chart at 104°F</dt>
        <dd className="kelvin-type-label">{reading.label} + {STANDARD_ATMOSPHERE_PSI} psi ≈ {absolute} psia</dd>
      </dl>
      <p className={`kelvin-type-callout ${T.sub}`}>Gauge pressure starts at local atmospheric pressure. Absolute pressure starts at a perfect vacuum. Using standard atmospheric pressure here, {absolute} psia is below 45 psia, so the appliance is low-pressure.</p>
      <LessonTransferCheck T={T}
        prompt="Another refrigerant’s liquid saturation pressure is 46 psia at 104°F. Does that appliance qualify as low-pressure?"
        options={[[false, 'Yes, 46 psia qualifies'], [true, 'No, 46 psia is above the cutoff']]}
        explanation="The rule says below 45 psia, so even exactly 45 psia would not qualify. The chart’s rounded gauge-pressure bands are not the legal cutoff." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.152" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal pressure classification definitions</a>
    </section>
  </StudyDisclosure>;
}
