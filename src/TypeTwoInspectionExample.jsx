import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

const SCHEDULE = [
  ['Commercial or industrial process · 500 lb or more', 'Every three months until four straight quarters at or below the applicable leak-rate limit.'],
  ['Commercial or industrial process · 50 to under 500 lb', 'Once per calendar year until one year at or below the limit.'],
  ['Comfort cooling · 50 lb or more', 'Once per calendar year until one year at or below the limit.'],
];

export default function TypeTwoInspectionExample({ T }) {
  return <StudyDisclosure T={T} label="Put the next inspection on the calendar">
    <section aria-label="Worked leak inspection example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A supermarket rack with exactly 500 lb of R-22 exceeded its Section 608 leak-rate limit. Its repaired leak passed both tests. That closes the repair check, not the inspection schedule: the rack is commercial and meets the 500 lb cutoff, so inspections are due every three months.</p>
      <dl className="kelvin-identity-group kelvin-sheet-directory">
        {SCHEDULE.map(([label, detail]) => <div key={label} className="min-w-0 space-y-1 px-3 py-2">
          <dt className="kelvin-type-label">{label}</dt>
          <dd className={`kelvin-type-caption ${T.sub}`}>{detail}</dd>
        </div>)}
      </dl>
      <p className={`kelvin-type-caption ${T.sub}`}>For covered appliances above their limit. This example assumes no qualifying automatic leak detection. A certified technician checks visible, accessible components, subject to the rule’s exceptions.</p>
      <LessonTransferCheck T={T}
        prompt="A covered office comfort-cooling system holds 620 lb of R-22 and exceeded its limit. With no inspection exception, which schedule applies?"
        options={[[false, 'Every three months'], [true, 'Once per calendar year']]}
        explanation="Comfort cooling uses the annual schedule. The 500 lb boundary changes the schedule for commercial and industrial process refrigeration, not comfort cooling." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(g)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal leak inspection rule</a>
    </section>
  </StudyDisclosure>;
}
