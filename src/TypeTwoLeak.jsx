import { answerFeedbackSurface } from './AnswerChoice.jsx';
import { useId, useRef } from 'react';
import { useIso } from './appHooks.js';
import LessonTransferCheck from './LessonTransferCheck.jsx';
import { StudyDisclosure } from './StudyControls.jsx';
import TypeTwoSafetyExample from './TypeTwoSafetyExample.jsx';
import { TYPE_II_ALARM_EXAMPLE, TYPE_II_LEAK_TEST_EXAMPLE } from './typeTwoSafety.js';
import { LEAK_CHOICES, ROOM_ALARM_EXAMPLE, SECTION_608_LEAK_RATES } from './typeTwoLeak.js';

export function LeakHistoryArt({ revealed = false, preview = false }) {
  const id = useId();
  const ink = 'var(--kelvin-inset-ink)';
  const amber = 'var(--kelvin-amber-soft-ink)';
  const green = 'var(--kelvin-emerald-data)';
  const blue = 'var(--kelvin-blue-data)';
  const trace = 'M27 37C49 41 68 56 88 63V37C110 41 130 56 151 63V37C172 41 194 56 215 63';
  return <svg aria-hidden="true" focusable="false" viewBox={preview ? "0 0 300 113" : "0 0 300 86"} className={preview ? "kelvin-study-vignette" : "block h-auto w-full"}>
      <defs>
        <linearGradient id={id + '-wash'} x2="0" y2="1">
          <stop stopColor={blue} stopOpacity=".22"/><stop offset="1" stopColor={blue} stopOpacity=".02"/>
        </linearGradient>
        <radialGradient id={id + '-marker'} cx=".35" cy=".3" r=".8">
          <stop stopColor={ink} stopOpacity=".88"/><stop offset="1" stopColor={amber}/>
        </radialGradient>
      </defs>
      {preview && <g fill={ink} fontSize="13" fontWeight="650">
        <text x="27" y="14">Refrigerant remaining</text>
        <circle cx="216" cy="10" r="3.5" fill={amber} />
        <text x="225" y="14">Top-ups</text>
      </g>}
      <g data-leak-history-plot="">
      <path d="M27 22h248v63H27z" fill={`url(#${id}-wash)`}/>
      <path d="M27 24v61h248m-248-48h248m-248 24h248" fill="none" stroke={ink} strokeOpacity=".24" strokeDasharray="2 4"/>
      <path d={trace} fill="none" stroke={blue} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      <g data-leak-history-topups="" stroke={amber} strokeWidth="2.4">
        <path d="M88 60V39M151 60V39" fill="none"/>
        <circle cx="88" cy="37" r="4.2" fill={`url(#${id}-marker)`}/>
        <circle cx="151" cy="37" r="4.2" fill={`url(#${id}-marker)`}/>
      </g>
      {revealed && !preview && <g data-leak-history-repair="" className="kelvin-mission-reveal">
        <circle cx="215" cy="63" r="7.5" fill="none" stroke={amber} strokeOpacity=".7"/>
        <circle cx="215" cy="63" r="4.4" fill={amber}/>
        <path d="M221 63h53" fill="none" stroke={green} strokeWidth="3" strokeDasharray="4 5" strokeLinecap="round"/>
      </g>}
      </g>
      {preview && <text x="27" y="105" fill={ink} fontSize="12">Illustration, not a measured rate</text>}
      {preview && <text x="275" y="105" textAnchor="end" fill={ink} fontSize="12">Time →</text>}
  </svg>;
}

function LeakHistory({ revealed, T }) {
  return <figure className="kelvin-mission-preview kelvin-core-bench rounded-[23px] px-3 py-2">
    <div className="flex flex-wrap justify-between gap-x-2 kelvin-type-caption">
      <span>Refrigerant remaining</span>
      <span className={T.sub}>Illustration, not a measured rate</span>
    </div>
    <LeakHistoryArt revealed={revealed} />
    <div className={`kelvin-type-caption text-end ${T.sub}`}>Time →</div>
    <figcaption className={`kelvin-type-caption ${T.sub}`}>Top-ups briefly restore the charge. {revealed && 'Dashed line: what holding steady after a successful repair could look like.'}</figcaption>
  </figure>;
}

export default function TypeTwoLeak({ item, picked, revealed, lens, T, onPick, onReset }) {
  const prompt = useRef(null), feedback = useRef(null), moveFocus = useRef(false);
  useIso(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (revealed ? feedback.current : prompt.current)?.focus({ preventScroll: true });
  }, [revealed]);

  return <>
    {!revealed && <p ref={prompt} tabIndex={-1} className="kelvin-type-body">The same unit is low after two top-ups. That’s a clue to investigate for a leak, not proof and not a reason to keep topping it up.</p>}
    <LeakHistory revealed={revealed} T={T} />
    {!revealed && <section aria-label={ROOM_ALARM_EXAMPLE.title} className="kelvin-copy-group min-w-0">
      <h3 className="kelvin-type-headline">{ROOM_ALARM_EXAMPLE.title}</h3>
      <p className={`kelvin-type-callout ${T.sub}`}>{ROOM_ALARM_EXAMPLE.explanation}</p>
    </section>}
    {!revealed ? <div role="group" aria-label="Explore the service decision" className="grid gap-2">
      {LEAK_CHOICES.map(({ id, label }) => <button key={id} type="button"
        className={`kelvin-choice-press min-h-11 w-full rounded-full px-3 py-2 kelvin-type-label ${T.chip}`}
        onClick={event => { moveFocus.current = event.detail === 0; onPick(id); }}>{label}</button>)}
    </div> : <>
      <p ref={feedback} tabIndex={-1} role="status" className={`kelvin-type-callout rounded-2xl p-3 ${answerFeedbackSurface(T, picked === 'look-for-leak')}`}>
        {picked === 'look-for-leak' ? 'Right. ' : ''}Repeated low charge is a clue, not proof. Investigate for a leak; adding refrigerant doesn’t fix the cause.
      </p>
      <div className="kelvin-copy-group">
        <h3 className="kelvin-type-headline">Compare the annual rate, not one refill</h3>
        <p className={`kelvin-type-callout ${T.sub}`}>A covered retail rack holds 80 lb of ozone-depleting refrigerant. Its calculated annual leak rate is 25%. That exceeds the 20% threshold for commercial refrigeration under Section 608. The amount added once is not the annual rate.</p>
      </div>
      <StudyDisclosure T={T} label="Which job sets the threshold?">
        <div className="kelvin-copy-group">
          <h3 className="kelvin-type-headline">One system, two jobs</h3>
          <p className={`kelvin-type-callout ${T.sub}`}>A plant system uses 60% of its operating capacity to cool a manufacturing line and 40% to cool offices. It counts as industrial process refrigeration. Under Section 608, the cutoff is at least 50% of capacity used for the process, not how many rooms or people the system cools.</p>
        </div>
        <LessonTransferCheck T={T}
          prompt="A different covered system splits its capacity exactly in half between cooling a production line and cooling offices. Which annual leak-rate threshold applies under Section 608?"
          options={[[false,'10% · Comfort cooling'],[true,'30% · Industrial process refrigeration']]}
          explanation="Exactly 50% meets the industrial process refrigeration definition. For this covered Section 608 appliance, that category uses 30%." />
        <a href="https://www.ecfr.gov/current/title-40/section-82.152" target="_blank" rel="noreferrer"
          className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA definitions</a>
      </StudyDisclosure>
      <TypeTwoSafetyExample T={T} example={TYPE_II_LEAK_TEST_EXAMPLE} />
      <TypeTwoSafetyExample T={T} example={TYPE_II_ALARM_EXAMPLE} />
      <StudyDisclosure T={T} label={lens === 'exam' ? 'Section 608 thresholds' : 'When the rule applies'}>
        <p className="kelvin-type-callout">{item.exam}</p>
        <dl className="kelvin-identity-group kelvin-sheet-directory">
          {SECTION_608_LEAK_RATES.map(([name, value]) => <div key={name} className="kelvin-identity-fact">
            <dt className="kelvin-identity-row-label kelvin-type-caption min-w-0">{name}</dt>
            <dd className="kelvin-identity-value kelvin-type-label tabular-nums">{value}</dd>
          </div>)}
        </dl>
        <p className={`kelvin-type-caption ${T.sub}`}>{item.detail}</p>
        <p className={`kelvin-type-caption ${T.sub}`}>{ROOM_ALARM_EXAMPLE.reference}</p>
        <a href="https://www.ecfr.gov/current/title-40/section-82.157#p-82.157(g)(4)" target="_blank" rel="noreferrer"
          className={`kelvin-type-caption inline-flex min-h-11 items-center underline underline-offset-4 ${T.sub}`}>EPA inspection exception</a>
      </StudyDisclosure>
      <button type="button" className={`kelvin-type-caption min-h-11 px-2 ${T.sub}`}
        onClick={event => { moveFocus.current = event.detail === 0; onReset(); }}>Try the diagnosis again</button>
    </>}
  </>;
}
