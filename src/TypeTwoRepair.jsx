import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useRef } from 'react';
import { useIso } from './appHooks.js';
import { IdentityOrb } from './StudyIdentity.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoExtensionExample from './TypeTwoExtensionExample.jsx';
import TypeTwoInspectionExample from './TypeTwoInspectionExample.jsx';
import TypeTwoRecordsExample from './TypeTwoRecordsExample.jsx';
import { REPAIR_CHOICES } from './typeTwoRepair.js';

const steps = [
  { identity: 'equipment', label: 'Leak repaired', detail: 'Record what was repaired.' },
  { identity: 'pressure', label: 'Initial test passed', detail: 'Checked before adding refrigerant.' },
  { identity: 'question', label: 'Follow-up verification', detail: 'Check that the repair held and document the test.' },
];

export default function TypeTwoRepair({ picked, revealed, T, lens, onPick, onReset }) {
  const prompt = useRef(null), status = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? status.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">
      For this covered retail rack, the initial test verifies the fix before refrigerant goes back in. The follow-up test checks that the repair held. Record both results.
    </p>}
    <section className="kelvin-mission-preview kelvin-core-bench rounded-[23px] p-3" aria-label="Service ticket">
      <h4 className={`kelvin-type-caption ${T.sub}`}>Service ticket · Retail rack</h4>
      <ol className="mt-2 kelvin-identity-group">
        {steps.map(({ identity, label, detail }, i) => <li key={label}
          className={`flex min-w-0 items-center gap-2 px-1 py-1.5 ${i === 2 && revealed ? 'kelvin-mission-reveal' : ''}`}>
          <IdentityOrb T={T} identity={i === 2 && revealed ? 'exam' : identity} compact />
          <div className="min-w-0">
            <p className="kelvin-type-label">{label}</p>
            <p className={`kelvin-type-caption ${T.sub}`}>{detail}</p>
          </div>
        </li>)}
      </ol>
      <p className={`mt-2 kelvin-type-caption ${T.sub}`}>Verification checks the repaired leak. A scheduled inspection looks for leaks across the appliance and can still be due after both tests pass.</p>
    </section>
    {!revealed ? <div role="group" aria-label="Explore how to finish the job" className="grid gap-2">
      {REPAIR_CHOICES.map(({ id, label }) => <button key={id} type="button"
        className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 py-2 kelvin-type-label ${T.chip}`}
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{label}</button>)}
    </div> : <>
      <p ref={status} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${answerFeedbackSurface(T, picked === 'follow-up')}`}>
        {picked === 'follow-up' ? 'Right. ' : ''}The first test checks the fix. The follow-up checks that it held. Give the owner or operator the results; they keep both records for at least three years.
      </p>
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Section 608 timing' : 'Two deadlines to know'}>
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
      <TypeTwoInspectionExample T={T} />
      <TypeTwoRecordsExample T={T} />
      <TypeTwoExtensionExample T={T} />
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Try the ticket again</button>
    </>}
  </>;
}
