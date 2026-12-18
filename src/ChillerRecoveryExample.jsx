import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

const SERVICE_CASES = [
  ['Replacing the evaporator', '25 mm Hg absolute', 'Removing this coil is major work. For a covered chiller with no applicable exception, use the standard recovery target. That target also applies to disposal in this case.'],
  ['A qualifying non-major repair', '0 psig ceiling', 'This job will not be followed by evacuation to the atmosphere. The special rule for a low-pressure appliance sets this ceiling before opening. It is not the same scale or reading as the standard recovery target.'],
];

export default function ChillerRecoveryExample({ T }) {
  return <StudyDisclosure T={T} fadeEdges label="Which rule fits this job?">
    <section aria-label="Worked chiller service examples" className="kelvin-study-flow">
      <dl aria-label="Readings for the two chiller jobs" className="kelvin-study-flow">
        {SERVICE_CASES.map(([title, reading, copy]) => <div key={title} className="kelvin-copy-group">
          <dt className="kelvin-type-label">{title}</dt>
          <dd className="kelvin-copy-group">
            <p className="kelvin-type-reading-title tabular-nums">{reading}</p>
            <p className={`kelvin-type-body ${T.sub}`}>{copy}</p>
          </dd>
        </div>)}
      </dl>
      <p className={`kelvin-type-callout ${T.sub}`}>For that narrow non-major exception, a refrigerant boiling at 82°F at standard atmospheric pressure is on the 85°F-or-below side of the rule. A pressurization method that requires purging afterward isn’t allowed in that case.</p>
      <p className="kelvin-type-body">In exam wording, an evacuation level can mean the legal refrigerant recovery endpoint (psig, inches Hg vacuum, or mm Hg absolute, as specified). A vacuum pump’s dehydration target is measured in microns. Read the job and its units before choosing a number.</p>
      <p className={`kelvin-type-caption ${T.sub}`}>For covered disposal jobs, technicians keep recovery records for three years when the appliance’s full charge is more than 5 lb and less than 50 lb. Neither endpoint is included.</p>
      <LessonTransferCheck T={T}
        prompt="A different covered low-pressure chiller is being scrapped. No exception applies. Which reading is the target?"
        options={[[false,'0 psig'],[true,'25 mm Hg absolute']]}
        explanation="Disposal in this case uses the regular evacuation table. The 0 psig ceiling is for the qualifying non-major repair case above." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.156#p-82.156(a)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal recovery rule and exceptions</a>
    </section>
  </StudyDisclosure>;
}
