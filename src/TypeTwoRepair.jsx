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
    {revealed && <div ref={status} tabIndex={-1} role="status" className="kelvin-copy-group">
      <p className={`kelvin-type-row-title rounded-2xl px-3 py-2 ${answerFeedbackSurface(T, picked === 'follow-up')}`}>{picked === 'follow-up' ? 'Right. Follow up.' : 'Keep the ticket open.'}</p>
      <p className="kelvin-type-body">The first test checks the fix. The follow-up checks that it held. Give the owner or operator the results; they keep both records for at least three years.</p>
    </div>}
    <section className="kelvin-copy-group" aria-label="Service ticket">
      <h4 ref={prompt} tabIndex={-1} className={`kelvin-type-caption ${T.sub}`}>Service ticket · Retail rack</h4>
      <ol className="kelvin-identity-group kelvin-sheet-directory">
        {(revealed ? steps : steps.slice(0, 2)).map(({ identity, label, detail }, i) => <li key={label}
          className={`flex min-w-0 items-center gap-2 px-2 py-1 ${i === 2 ? 'kelvin-mission-reveal' : ''}`}>
          <IdentityOrb T={T} identity={i === 2 ? 'exam' : identity} compact quiet={!revealed} className={!revealed ? '!size-[30px] [&>svg]:!size-[17px]' : ''} />
          <div className="min-w-0">
            <p className={revealed ? "kelvin-type-row-title" : "kelvin-type-caption kelvin-weight-medium"}>{!revealed && i === 1 ? 'Test passed before recharge' : label}</p>
            {revealed && <p className={`kelvin-type-caption ${T.sub}`}>{detail}</p>}
          </div>
        </li>)}
      </ol>
    </section>
    {!revealed ? <div role="group" aria-label="Explore how to finish the job" className="grid gap-1.5 max-[360px]:grid-cols-2">
      {REPAIR_CHOICES.map(({ id, label }) => <button key={id} type="button" aria-label={label}
        className={`kelvin-choice-press min-h-[44px] min-w-0 w-full rounded-full px-2 py-1 kelvin-type-label ${T.chip}`}
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{id === 'close' ? 'Close the ticket' : 'Follow up and record'}</button>)}
    </div> : null}
    <p className={`kelvin-type-body ${T.sub}`}>Verification checks the repaired leak. A scheduled inspection looks for leaks across the appliance and can still be due after both tests pass.</p>
    {revealed && <>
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
