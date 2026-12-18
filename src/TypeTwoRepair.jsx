import AnswerChoice from './AnswerChoice.jsx';
import StudySuccess from './StudySuccess.jsx';
import { StudyBlockHeading } from './learningUI.jsx';
import { useRef } from 'react';
import { useIso } from './appHooks.js';
import { IdentityOrb } from './StudyIdentity.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoExtensionExample from './TypeTwoExtensionExample.jsx';
import TypeTwoInspectionExample from './TypeTwoInspectionExample.jsx';
import TypeTwoRecordsExample from './TypeTwoRecordsExample.jsx';
import { REPAIR_CHOICES, TYPE_II_VERIFICATION_SCOPE } from './typeTwoRepair.js';

const steps = [
  { identity: 'equipment', label: 'Leak repaired', detail: 'Record what was repaired.' },
  { identity: 'pressure', label: 'Initial test passed', detail: 'Checked before adding refrigerant.' },
  { identity: 'question', label: 'Follow-up verification', detail: 'Check that the repair held and document the test.' },
];

export default function TypeTwoRepair({ picked, revealed, T, lens, onPick, onReset }) {
  const prompt = useRef(null), status = useRef(null), moveFocus = useRef(null);
  useIso(() => {
    if (moveFocus.current === null) return;
    const byKeyboard = moveFocus.current;
    moveFocus.current = null;
    const target = revealed ? status.current : prompt.current;
    target?.closest('[data-kelvin-sheet-scroll]')?.scrollTo(0, 0);
    if (byKeyboard) target?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {revealed && (picked === 'follow-up'
      ? <StudySuccess feedbackRef={status} title="Right. Follow up.">
        <p className="kelvin-type-callout">Give the owner or operator the results; they keep both records for at least three years.</p>
      </StudySuccess>
      : <div ref={status} tabIndex={-1} role="status" className={`rounded-[20px] p-3 kelvin-copy-group ${T.sheetCard}`}>
        <p className="kelvin-type-label">Keep the ticket open.</p>
        <p className="kelvin-type-callout">The first test checks the fix. The follow-up checks that it held. Give the owner or operator the results; they keep both records for at least three years.</p>
      </div>)}
    <section className="kelvin-copy-group" aria-label="Service ticket">
      <StudyBlockHeading T={T} identity="equipment" compact quiet heading="h4" leadingRef={prompt}
        titleClass="kelvin-type-reading-title" title={revealed ? 'Service ticket · Retail rack' : 'Test passed'} />
      {!revealed && <p className={`kelvin-type-callout ${T.sub}`}>The first test checks the fix. Follow up to see if it held.</p>}
      {revealed && <ol className="kelvin-identity-group kelvin-sheet-directory">
        {steps.map(({ identity, label, detail }, i) => <li key={label}
          className={`flex min-w-0 items-center gap-2 px-2 py-1 ${i === 2 ? 'kelvin-mission-reveal' : ''}`}>
          <IdentityOrb T={T} identity={i === 2 ? 'exam' : identity} compact />
          <div className="min-w-0">
            <p className="kelvin-type-row-title">{label}</p>
            <p className={`kelvin-type-caption ${T.sub}`}>{detail}</p>
          </div>
        </li>)}
      </ol>}
    </section>
    {!revealed ? <div role="group" aria-label="Explore how to finish the job" className="grid gap-2 max-[360px]:grid-cols-2">
      {REPAIR_CHOICES.map(({ id, label }) => <AnswerChoice key={id} T={T} surface={T.sheetCard} aria-label={label}
        className="kelvin-choice-press min-h-11 w-full rounded-[20px] px-2 py-2 text-left kelvin-type-label"
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{id === 'close' ? 'Close ticket' : 'Follow up'}</AnswerChoice>)}
    </div> : null}
    <p className={`kelvin-type-body ${T.sub}`}>Verification checks the repaired leak. A scheduled inspection looks for leaks across the appliance and can still be due after both tests pass.</p>
    {revealed && <>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Section 608 timing' : 'Two deadlines to know'}>
        <p className={`kelvin-type-body ${T.sub}`}>{TYPE_II_VERIFICATION_SCOPE}</p>
        <dl className="kelvin-identity-group kelvin-sheet-directory">
          <div className="kelvin-identity-fact flex-col items-start">
            <dt className="kelvin-identity-row-label kelvin-type-label">Repair window</dt>
            <dd className="kelvin-type-caption kelvin-identity-row-label">Normally 30 days from the refrigerant addition that showed the rate was over the limit. The 120-day window applies when an industrial process shutdown is required.</dd>
          </div>
          <div className="kelvin-identity-fact flex-col items-start">
            <dt className="kelvin-identity-row-label kelvin-type-label">Follow-up test</dt>
            <dd className="kelvin-type-caption kelvin-identity-row-label">Normally within 10 days of the successful initial test. If the system or part was evacuated for the repair, count from the return to normal operation.</dd>
          </div>
        </dl>
        <p className={`kelvin-type-caption ${T.sub}`}>These clocks apply to covered repairs. Check the rule for exceptions and extensions.</p>
      </StudyDisclosure>
      <StudyDisclosure T={T} label="When repair doesn’t hold">
        <p className="kelvin-type-body">A failed test does not start a new 30-day clock. Make any further repairs allowed within the applicable repair window, or meet the requirement for a written retrofit or retirement plan. For a covered case, the normal one-year completion window is not permission to ignore a leak for a year.</p>
        <p className="kelvin-type-body">Mothballing means a temporary shutdown with refrigerant evacuated to at least atmospheric pressure from the appliance or isolated section. It can suspend applicable deadlines. The automatic 18-month allowance is for retirement with a qualifying exempt-refrigerant replacement, not any retrofit.</p>
        <p className="kelvin-type-body">For a covered appliance with a full charge of at least 50 lb, losing 125% or more of full charge in one calendar year triggers a report by March 1 of the following year. That report does not replace corrective action.</p>
        <a href="https://www.ecfr.gov/current/title-40/section-82.157" target="_blank" rel="noreferrer" className="kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4">Section 608 leak repair rule</a>
      </StudyDisclosure>
      <TypeTwoInspectionExample T={T} />
      <TypeTwoRecordsExample T={T} />
      <TypeTwoExtensionExample T={T} />
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Try the ticket again</button>
    </>}
  </>;
}
