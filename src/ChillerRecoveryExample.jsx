import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

const SERVICE_CASES = [
  ['Replacing the evaporator', 'Removing this coil is major work. For a covered chiller with no applicable exception, use the standard 25 mm Hg absolute recovery target. The same standard applies to disposal in this case.'],
  ['A qualifying non-major repair', 'This job will not be followed by evacuation to the atmosphere. The special rule for a low-pressure appliance sets a ceiling of 0 psig before opening. That is not the same scale or reading as 25 mm Hg absolute.'],
];

export default function ChillerRecoveryExample({ T }) {
  return <StudyDisclosure T={T} label="Which rule fits this job?">
    <section aria-label="Worked chiller service examples" className="kelvin-study-flow">
      <dl className="kelvin-identity-group kelvin-sheet-directory">
        {SERVICE_CASES.map(([title, copy]) => <div key={title} className="min-w-0 space-y-1 px-3 py-2">
          <dt className="kelvin-type-label">{title}</dt>
          <dd className={`kelvin-type-callout ${T.sub}`}>{copy}</dd>
        </div>)}
      </dl>
      <p className={`kelvin-type-callout ${T.sub}`}>For that narrow non-major exception, a refrigerant boiling at 82°F at standard atmospheric pressure is on the 85°F-or-below side of the rule. A pressurization method that requires purging afterward isn’t allowed in that case.</p>
      <LessonTransferCheck T={T}
        prompt="A different covered low-pressure chiller is being scrapped. No exception applies. Which reading is the target?"
        options={[[false,'0 psig'],[true,'25 mm Hg absolute']]}
        explanation="Disposal in this case uses the regular evacuation table. The 0 psig ceiling is for the qualifying non-major repair case above." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal recovery rule and exceptions</a>
    </section>
  </StudyDisclosure>;
}
