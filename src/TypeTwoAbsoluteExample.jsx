import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import { TYPE_II_PT_EXAMPLE as sample } from './typeTwoPt.js';
import { gaugeToAbsolute, NIST_PRESSURE_UNITS, STANDARD_ATMOSPHERE_PSI } from './pressureReference.js';


export default function TypeTwoAbsoluteExample({ T }) {
  const worked = gaugeToAbsolute(Number(sample.pressure), STANDARD_ATMOSPHERE_PSI).toFixed(1);
  return <StudyDisclosure T={T} label="What do psig and psia mean?">
    <section aria-label="Worked gauge-to-absolute example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A gauge open to the room reads zero, but the air still presses on it. Absolute pressure counts that air pressure too.</p>
      <p className={`rounded-2xl p-3 tabular-nums kelvin-type-label ${T.well}`}>
        {sample.pressure} psig + {STANDARD_ATMOSPHERE_PSI} psi ≈ {worked} psia
      </p>
      <p className={`kelvin-type-callout ${T.sub}`}>This uses standard atmospheric pressure. The R-410A chart in this lesson is already in psig, so look up {sample.pressure} there, not {worked}. Convert only when you need an absolute reading.</p>
      <LessonTransferCheck T={T}
        prompt="At another site, the air pressure is 12.2 psia and the gauge reads 80 psig. What’s the absolute pressure?"
        options={[[false,'94.7 psia'],[true,`${gaugeToAbsolute(80,12.2).toFixed(1)} psia`]]}
        explanation="Add the local air pressure: 80 + 12.2 = 92.2 psia. The 14.7 psi value is for standard atmosphere, not every location." />
      <a href={NIST_PRESSURE_UNITS} target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>NIST pressure units</a>
    </section>
  </StudyDisclosure>;
}
