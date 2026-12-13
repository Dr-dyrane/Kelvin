import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

const TIMELINE = [
  ['By day 30', 'The owner or operator requests an extension from EPA. Finish and verify the other significant leak repairs that don’t need extra time.'],
  ['Day 62', 'The required part arrives. Keep a record of the repair efforts and why the part delayed the job.'],
  ['By day 92', 'Finish the covered repair and verification within the extension. The parts allowance is up to 30 days after delivery, capped at day 180 in this case.'],
];

export default function TypeTwoExtensionExample({ T }) {
  return <StudyDisclosure T={T} label="When a repair part is late">
    <section aria-label="Worked repair extension example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A retail rack with 80 lb of R-22 exceeds its Section 608 leak-rate limit on day 0. A required part won’t be available within 30 days. The extra time isn’t automatic.</p>
      <dl className="kelvin-identity-group kelvin-sheet-directory">
        {TIMELINE.map(([label, detail]) => <div key={label} className="min-w-0 space-y-1 px-3 py-2">
          <dt className="kelvin-type-label tabular-nums">{label}</dt>
          <dd className={`kelvin-type-caption ${T.sub}`}>{detail}</dd>
        </div>)}
      </dl>
      <p className={`kelvin-type-callout ${T.sub}`}>Include the facility and owner, leak and full-charge details, repairs already done, the reason for the delay, and the expected finish date. Use the source below for the full list.</p>
      <LessonTransferCheck T={T}
        prompt="In another eligible retail case, the paperwork was filed on time and the part arrives on day 165. What’s the latest day allowed?"
        options={[[false, 'Day 195'], [true, 'Day 180']]}
        explanation="Thirty days after delivery would be day 195, but the 180-day cap comes first. This retail case doesn’t involve an industrial process shutdown." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(f)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal repair extension rule</a>
    </section>
  </StudyDisclosure>;
}
