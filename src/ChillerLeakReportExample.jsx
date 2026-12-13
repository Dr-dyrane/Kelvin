import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';

export default function ChillerLeakReportExample({ T }) {
  return <StudyDisclosure T={T} label="When a leak needs a report">
    <section aria-label="Worked chronic leak reporting example" className="kelvin-study-flow">
      <p className="kelvin-type-body">A chiller can lose more than one full charge over a year if leaks continue after it’s topped up.</p>
      <dl className={`min-w-0 space-y-1 rounded-2xl p-3 tabular-nums ${T.well}`}>
        <dt className="kelvin-type-caption">80 lb full charge of R-123 · 100 lb leaked in one calendar year</dt>
        <dd className="kelvin-type-label">100 ÷ 80 × 100 = 125%</dd>
      </dl>
      <p className={`kelvin-type-callout ${T.sub}`}>This covered chiller hits the threshold exactly. For equipment with at least 50 lb of a covered ozone-depleting refrigerant, the owner or operator reports losses of 125% or more by March 1 of the following year. The report describes efforts to find and fix the leaks.</p>
      <p className={`kelvin-type-callout ${T.sub}`}>This is a calendar-year reporting rule, not the threshold for repair or inspection.</p>
      <LessonTransferCheck T={T}
        prompt="A different R-123 chiller holds 120 lb and loses 144 lb in one calendar year. Does this trigger the chronic leak report?"
        options={[[true, 'No, below the reporting threshold'], [false, 'Yes, more than a full charge leaked']]}
        explanation="144 ÷ 120 = 120%. That’s more than one full charge, but below 125%. Other leak repair or inspection duties can still apply." />
      <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(j)" target="_blank" rel="noreferrer"
        className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA chronic leak reporting rule</a>
    </section>
  </StudyDisclosure>;
}
