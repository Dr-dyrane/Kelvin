import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

const RECORDS = [
  ['Leak inspection', 'Date, methods, where leaks were found, and confirmation that visible and accessible parts were inspected.'],
  ['Repair verification', 'Appliance location, test dates, locations of repaired leaks tested, test types, and results of the initial and follow-up tests.'],
];

export default function TypeTwoRecordsExample({ T }) {
  return <StudyDisclosure T={T} fadeEdges label="Who keeps the repair records?">
    <section aria-label="Worked leak records example" className="kelvin-study-flow">
      <header className="kelvin-copy-group">
        <h3 className="kelvin-type-reading-title">The owner or operator keeps them</h3>
        <p className={`kelvin-type-body ${T.sub}`}>On a grocery rack with 90 lb of R-22, the contractor hands over the records when each service ends. The owner or operator keeps the inspection and test records for at least three years, on paper or electronically.</p>
      </header>
      <dl aria-label="Records to keep" className="kelvin-study-flow">
        {RECORDS.map(([label, detail]) => <div key={label} className="kelvin-copy-group">
          <dt className="kelvin-type-label">{label}</dt>
          <dd className={`kelvin-type-caption ${T.sub}`}>{detail}</dd>
        </div>)}
      </dl>
      <LessonTransferCheck T={T}
        prompt="A different covered appliance is still operating four years later. May its operator discard the only record of how its full charge was determined?"
        options={[[false, 'Yes. Three years have passed.'], [true, 'No. Keep it until three years after retirement.']]}
        explanation="A full-charge record is different from a verification test record. Keep the full-charge determination until three years after the appliance is retired." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(l)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>Federal leak recordkeeping rule</a>
    </section>
  </StudyDisclosure>;
}
